# 3analytics-ae-triage

A tiny adverse event (AE) text classifier and a triage agent that logs every step. Runs offline with no dependencies.

> **Demo and research use only.** The model misses many real events (recall 0.55 on our small test). Do not use it to decide what gets reported. Not validated for GxP use.

```sh
pip install 3analytics-ae-triage
```

```python
from ae_triage import Classifier, TriageAgent

Classifier().score("She developed hives after the injection.")

TriageAgent(products=["Examplol"]).run("My mother developed a rash after taking Examplol.")
# {'route': 'review', 'missing': [], 'products': ['Examplol'], 'log': [...], ...}
```

Or from a terminal: `ae-triage "My mother developed a rash after taking Examplol." Examplol`

## The agent

It runs five tools: classify, find product, find patient, find reporter, check seriousness. It then checks the four minimum criteria for a valid case and suggests a route:

| Route | Meaning |
|---|---|
| `urgent_review` | A seriousness term was found, whatever the model says |
| `review` | Event found and all four criteria present |
| `follow_up` | Event found, something is missing |
| `likely_not_ae` | No event detected; still needs sampling by a person |

The step order is fixed by default. Pass `planner=` to let an LLM choose the next tool; no LLM is included or called. Patient, reporter and seriousness checks are English keyword rules and do not handle negation ("nobody died" is still urgent).

## The model

Logistic regression over words and word pairs, stored as plain JSON. Trained on 8,000 template-generated sentences, with no patient data. On 40 separate hand-written sentences: precision 0.85, recall 0.55. That test is too small to predict real-world performance.

MIT, by [3Analytics](https://3analytics.com).
