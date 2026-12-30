---
license: mit
language: en
pipeline_tag: text-classification
tags: [pharmacovigilance, adverse-event, drug-safety, logistic-regression]
---
![3Analytics ae-triage-tiny: a tiny adverse event classifier](banner.png)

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

## About 3Analytics

[3Analytics](https://3analytics.com) builds AI-driven safety analytics for drugs, vaccines, medical devices and cosmetics.

| Product | What it does |
|---|---|
| [Signal Management](https://3analytics.com/signals/) | Brings safety data together and automates the signal workflow |
| [BioMed Literature](https://3analytics.com/bio-med-literature/) | Monitors literature and helps extract Individual Case Safety Reports |
| [IMDRF Coding](https://3analytics.com/imdrf/) | Codes medical device complaints with AI |
| [RegIntel](https://3analytics.com/regintel/) | Tracks regulatory updates, with Luna as its AI assistant |

[Contact us](https://3analytics.com/contact/) or email contact@3analytics.com.

The 3Analytics name and logo belong to 3Analytics and are not covered by the MIT license.
