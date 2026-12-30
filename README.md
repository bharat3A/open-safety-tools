![3Analytics open safety tools: free tools for drug and device safety](banner.png)

# 3Analytics open source

Small, free building blocks for drug, vaccine and medical device safety.

| Package | What it does | Folder |
|---|---|---|
| `@3analytics/pv-signal` | PRR, ROR, chi-square and IC signal statistics | `npm/pv-signal` |
| `@3analytics/imdrf-codes` | Parse, validate and roll up IMDRF codes | `npm/imdrf-codes` |
| `@3analytics/pv-chat-widget` | Chatbot web component with an adverse event flag | `npm/pv-chat-widget` |
| `3analytics-ae-triage` | Adverse event classifier and triage agent (Python) | `python` |
| `ae-triage-tiny` | The classifier's model card, weights and training script | `model` |
| MCP server | Lets AI assistants use the signal, IMDRF and triage tools | `mcp` |
| Safety Toolkit | Web app that puts the tools together on live openFDA data | `web` |

**Live demo:** https://huggingface.co/spaces/bharat3analytics/safety-toolkit

**Python:** `pip install 3analytics-ae-triage` ([PyPI](https://pypi.org/project/3analytics-ae-triage/))

The npm packages are not published yet. Until they are, use the source in each folder.

These are demos and building blocks, not 3Analytics' commercial products, and are not validated for GxP use.

## Test

```sh
cd npm/pv-signal && npm test            # same for the other npm folders; run `npm install` first in pv-chat-widget
cd python && pip install . pytest && pytest
pip install scikit-learn && python model/train.py
```

MIT licensed. See `LICENSE`. The web app bundles Pico CSS and Chart.js (both MIT), credited in `web/THIRD_PARTY.md`.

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
