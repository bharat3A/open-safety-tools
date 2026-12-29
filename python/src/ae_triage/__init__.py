"""Adverse event text classifier and triage agent. Research and demo use only."""
import json
import math
import re
import sys
from importlib.resources import files

__version__ = "0.1.0"
__all__ = ["Classifier", "TriageAgent", "tokenize"]


def tokenize(text):
    """Lowercase words plus adjacent word pairs."""
    w = re.findall(r"[a-z']+", text.lower())
    return w + [f"{a} {b}" for a, b in zip(w, w[1:])]


class Classifier:
    """Logistic regression over word presence. Weights are plain JSON, never pickle."""

    def __init__(self, path=None):
        raw = open(path, encoding="utf-8").read() if path else (
            files(__package__).joinpath("model.json").read_text(encoding="utf-8"))
        m = json.loads(raw)
        self.bias, self.weights, self.threshold = m["bias"], m["weights"], m["threshold"]

    def score(self, text):
        """Model score from 0 to 1 that the text describes an adverse event (not calibrated)."""
        z = self.bias + sum(self.weights.get(t, 0.0) for t in set(tokenize(text)))
        return 1 / (1 + math.exp(-max(-30.0, min(30.0, z))))

    def predict(self, text):
        return self.score(text) >= self.threshold


_PATIENT = re.compile(
    r"\b(\d{1,3}[- ]?(?:years?|yrs?|months?)[- ]?old|patient|(?:wo)?man|male|female|boy|girl|infant"
    r"|my (?:mother|father|son|daughter|wife|husband|child|baby)|he|she|i|me|my)\b", re.I)
_REPORTER = re.compile(
    r"\b(doctor|physician|nurse|pharmacist|dr|reported by|reporter|consumer|caregiver"
    r"|my (?:mother|father|son|daughter|wife|husband|child|baby)|i|we)\b", re.I)
_SERIOUS = re.compile(
    r"\b(died|death|fatal|life[- ]threatening|hospitali[sz]\w*|intensive care|icu|disab\w+"
    r"|birth defect|congenital|anaphyla\w+|seizures?|cardiac arrest)\b", re.I)


class TriageAgent:
    """Runs named tools over a report, logging every step.

    products: product names to look for.
    planner:  optional callable(state) -> next tool name, or None to stop. Put an LLM
              here to choose the steps. The default order is fixed and repeatable.
    """

    ORDER = ("classify", "find_product", "find_patient", "find_reporter", "check_seriousness")

    def __init__(self, products, classifier=None, planner=None, max_steps=10):
        self.products, self.max_steps = list(products), max_steps
        self.classifier = classifier or Classifier()
        self.planner = planner or (lambda s: next((t for t in self.ORDER if t not in s["findings"]), None))
        self.tools = {
            "classify": lambda t: {"adverse_event": self.classifier.predict(t),
                                   "score": round(self.classifier.score(t), 3)},
            "find_product": lambda t: [p for p in self.products
                                       if re.search(rf"(?<!\w){re.escape(p)}(?!\w)", t, re.I)],
            "find_patient": lambda t: self._first(_PATIENT, t),
            "find_reporter": lambda t: self._first(_REPORTER, t),
            "check_seriousness": lambda t: sorted({m.group(0).lower() for m in _SERIOUS.finditer(t)}),
        }

    @staticmethod
    def _first(pattern, text):
        m = pattern.search(text)
        return m.group(0) if m else None

    def run(self, text):
        state = {"text": text, "findings": {}, "log": []}
        for _ in range(self.max_steps):
            name = self.planner(state)
            if name is None:
                break
            if name not in self.tools:
                raise ValueError(f"planner chose unknown tool: {name!r}")
            result = self.tools[name](text)
            state["findings"][name] = result
            state["log"].append({"step": len(state["log"]) + 1, "tool": name, "result": result})
        f = state["findings"]
        event = f.get("classify", {}).get("adverse_event", False)
        criteria = {"patient": bool(f.get("find_patient")), "reporter": bool(f.get("find_reporter")),
                    "product": bool(f.get("find_product")), "event": event}
        missing = [k for k, ok in criteria.items() if not ok]
        serious = f.get("check_seriousness", [])
        # Seriousness terms always reach a person, even if the model says "not an event".
        route = ("urgent_review" if serious else "review" if event and not missing
                 else "follow_up" if event else "likely_not_ae")
        return {"route": route, "missing": missing, "criteria": criteria, "serious_terms": serious,
                "products": f.get("find_product", []), "score": f.get("classify", {}).get("score"),
                "log": state["log"], "needs_human_review": True}


def main():
    """Usage: ae-triage "report text" [product ...]"""
    if len(sys.argv) < 2:
        sys.exit(main.__doc__)
    print(json.dumps(TriageAgent(sys.argv[2:]).run(sys.argv[1]), indent=2))
