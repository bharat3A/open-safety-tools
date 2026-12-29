---
title: Safety Toolkit
colorFrom: green
colorTo: blue
sdk: static
app_file: index.html
pinned: false
license: mit
short_description: Drug and device safety tools on live openFDA data
---
# Safety Toolkit

Free, open-source demo tools for drug and device safety teams, by [3Analytics](https://3analytics.com). Runs entirely in the browser.

- **Signals:** PRR, ROR and IC for any drug and reaction, from live openFDA reports
- **IMDRF codes:** format check, annex, level and parent for device codes
- **Text triage:** a tiny adverse event classifier (demo only; it missed 9 of 20 events in our small test)
- **Help chat:** a small web component that flags messages that may describe an adverse event

Demo and research use only. Not validated for GxP use and not medical advice. A statistical signal does not show that a drug caused an event.

MIT licensed. Built with [Pico CSS](https://picocss.com) and [Chart.js](https://www.chartjs.org), both MIT; see `THIRD_PARTY.md`. Data from [openFDA](https://open.fda.gov), which does not endorse this app.
