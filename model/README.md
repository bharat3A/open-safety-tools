---
license: mit
language: en
pipeline_tag: text-classification
tags: [pharmacovigilance, adverse-event, drug-safety, logistic-regression]
---
![ae-triage-tiny: a tiny adverse event text classifier](banner.svg)

# ae-triage-tiny

A 2 KB baseline that scores whether an English sentence describes an adverse event. Logistic regression over words and word pairs, stored as plain JSON.

**Demo and research use only.** Not for deciding what gets reported, and not validated for GxP use.

## Use

```sh
pip install 3analytics-ae-triage
```
```python
from ae_triage import Classifier
Classifier().score("She developed hives after the injection.")      # bundled weights
Classifier("model.json").score("She developed hives.")              # this file
```
It does not load through the `transformers` library.

## Training data

8,000 sentences generated from templates in `train.py`, half describing an event. No patient or customer data.

## Results

40 hand-written sentences (`eval.jsonl`), written separately from the templates:

| Precision | Recall | True pos. | False pos. | False neg. | True neg. |
|---|---|---|---|---|---|
| 0.85 | 0.55 | 11 | 2 | 9 | 18 |

## Limits

It misses 9 of 20 events in this test, mostly symptoms and phrasing absent from the templates, and can be fooled by negation ("denies chest pain"). The test is too small to predict real-world performance. Scores are not calibrated probabilities. To improve it, retrain on a properly licensed, labelled corpus.

`train.py` is meant to run from the source repository, which also contains the Python package.
