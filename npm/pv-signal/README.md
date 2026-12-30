![3Analytics: signal statistics for JavaScript](https://raw.githubusercontent.com/bharat3A/open-safety-tools/main/assets/pv-signal.png)

# @3analytics/pv-signal

Disproportionality statistics for safety signal detection: PRR, ROR, Yates chi-square and the Information Component. No dependencies.

```sh
npm install @3analytics/pv-signal
```

```js
import { disproportionality, scanReports } from '@3analytics/pv-signal';

disproportionality({ a: 20, b: 80, c: 100, d: 1800 });
// { prr: 3.8, ror: 4.5, chiSquare: ..., ic025: ..., meetsEvansCriteria: true, ... }

scanReports([{ product: 'X', event: 'rash' }, /* ... */]); // every pair, highest ic025 first
```

| | Event | Other events |
|---|---|---|
| **Product** | a | b |
| **Other products** | c | d |

`meetsEvansCriteria` means a >= 3, PRR >= 2 and chi-square >= 4. `ic025` is a closed-form approximation. An undefined ratio is `null`; a ratio over zero is `Infinity`.

A statistical signal does not show that a product caused an event. Results need review by a qualified safety professional. This package is not validated for GxP use.

MIT, by [3Analytics](https://3analytics.com).

## More from 3Analytics

- [Safety Toolkit live demo](https://bharat3a.github.io/open-safety-tools/web/)
- [All open-source tools](https://github.com/bharat3A/open-safety-tools)
- Products: [Signal Management](https://3analytics.com/signals/), [BioMed Literature](https://3analytics.com/bio-med-literature/), [IMDRF Coding](https://3analytics.com/imdrf/) and [RegIntel](https://3analytics.com/regintel/)
- [Contact us](https://3analytics.com/contact/)

The 3Analytics name and logo belong to 3Analytics and are not covered by the MIT license.
