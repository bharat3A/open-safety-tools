"""Train on template-generated text; evaluate on separate hand-written sentences."""
import json, random, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "python/src"))
from ae_triage import tokenize, Classifier
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression

R = random.Random(7)
who = ["I", "The patient", "My mother", "A 45-year-old woman", "My son", "He", "She", "A male patient", "My husband", "The nurse", "We"]
drug = ["the tablet", "this medicine", "the vaccine", "the injection", "the new drug", "the pill", "the cream", "the implant", "the insulin pump", "the inhaler", "the infusion"]
sym = """a severe rash|nausea and vomiting|a bad headache|dizziness|chest pain|shortness of breath|swelling of the face|hives|a seizure|heavy bleeding|high fever|muscle pain|blurred vision|stomach cramps|an allergic reaction|liver failure|palpitations|extreme fatigue|numbness in the hands|a blood clot|itching all over|low blood pressure|diarrhea|an infection|severe burns|joint pain|insomnia|confusion|kidney injury|anaphylaxis|a stroke|abdominal pain""".split("|")
verb = ["developed", "experienced", "suffered", "had", "reported", "got", "complained of"]
after = ["after taking", "after using", "following", "two days after starting", "within hours of", "while on", "since starting"]
pos_t = ["{w} {v} {s} {a} {d}.", "{a} {d}, {w} {v} {s}.", "{s} occurred {a} {d}.", "{w} was hospitalized with {s} {a} {d}.", "{w} stopped {d} because of {s}.",
         "{d} caused {s}.", "{d} gave me {s}.", "{w} felt sick {a} {d}.", "{w} fainted {a} {d}.", "{w} died {a} {d}.", "{d} malfunctioned and {w} {v} {s}.", "{w} threw up {a} {d}.", "{w} ended up in the emergency room {a} {d}."]
neg_t = ["{w} asked how to store {d}.", "What is the price of {d}?", "{d} is available at the pharmacy.", "{w} would like to order {d}.", "{w} feels much better {a} {d}.",
         "{w} had no side effects {a} {d}.", "{w} did not experience {s} {a} {d}.", "{d} is approved for the treatment of {s}.", "{w} takes {d} for {s}.", "When will {d} be delivered?",
         "Does insurance cover {d}?", "The study of {d} starts next month.", "{w} missed the appointment for {d}.", "Please send the leaflet for {d}.", "{d} works well and {w} is happy.",
         "No {s} was reported {a} {d}.", "Can {w} take {d} with food?", "{w} denied {s} {a} {d}.", "The box for {d} arrived on time.", "{w} was prescribed {d} to treat {s}.", "{w} tolerated {d} well.", "The meeting is moved to Monday.", "Thank you for your help."]
def make(ts, n):
    return [R.choice(ts).format(w=R.choice(who), v=R.choice(verb), s=R.choice(sym), a=R.choice(after), d=R.choice(drug)) for _ in range(n)]
X = make(pos_t, 4000) + make(neg_t, 4000)
y = [1] * 4000 + [0] * 4000
vec = CountVectorizer(tokenizer=tokenize, token_pattern=None, lowercase=False, binary=True, min_df=3)
clf = LogisticRegression(C=0.3, max_iter=2000).fit(vec.fit_transform(X), y)
w = {t: round(float(clf.coef_[0][i]), 1) for t, i in sorted(vec.vocabulary_.items())}
w = {t: v for t, v in w.items() if abs(v) >= 0.5}  # keep only the weights that matter
out = root / "python/src/ae_triage/model.json"
out.write_text(json.dumps({"name": "ae-triage-tiny", "version": "0.1.0", "threshold": 0.5, "bias": round(float(clf.intercept_[0]), 1), "weights": w}, separators=(",", ":")))
for copy in ("model/model.json", "web/ae-model.json"):
    (root / copy).write_bytes(out.read_bytes())
m = Classifier()
ev = [json.loads(l) for l in (root / "model/eval.jsonl").read_text().splitlines()]
tp = fp = fn = tn = 0
for r in ev:
    p = m.predict(r["text"])
    if p != bool(r["label"]): print("wrong:", r, round(m.score(r["text"]), 2))
    tp += p and r["label"]; fp += p and not r["label"]; fn += (not p) and r["label"]; tn += (not p) and (not r["label"])
res = dict(n=len(ev), tp=tp, fp=fp, fn=fn, tn=tn, precision=round(tp/(tp+fp), 2), recall=round(tp/(tp+fn), 2), features=len(w))
(root / "model/metrics.json").write_text(json.dumps(res, indent=2)); print(res)
