![3Analytics: check and group IMDRF device codes](https://raw.githubusercontent.com/bharat3A/open-safety-tools/main/assets/imdrf-codes.png)

# @3analytics/imdrf-codes

Parse, validate and roll up IMDRF adverse event codes for medical devices. No dependencies.

```sh
npm install @3analytics/imdrf-codes
```

```js
import { parse, rollUp, tally } from '@3analytics/imdrf-codes';

parse('A0102');              // { annex: 'A', annexTitle: 'Medical Device Problem', level: 2, parent: 'A01', ... }
rollUp('E010203', 2);        // 'E0102'
tally(['A0101', 'A0102']);   // { counts: { A01: 2 }, invalid: [] }
```

This checks a code's **format**, not whether it exists in the current IMDRF release. Term names and definitions are not included; get them from [imdrf.org](https://www.imdrf.org). Independent of, and not endorsed by, IMDRF.

MIT, by [3Analytics](https://3analytics.com).

## More from 3Analytics

- [Safety Toolkit live demo](https://bharat3a.github.io/open-safety-tools/web/)
- [All open-source tools](https://github.com/bharat3A/open-safety-tools)
- Products: [Signal Management](https://3analytics.com/signals/), [BioMed Literature](https://3analytics.com/bio-med-literature/), [IMDRF Coding](https://3analytics.com/imdrf/) and [RegIntel](https://3analytics.com/regintel/)
- [Contact us](https://3analytics.com/contact/)

The 3Analytics name and logo belong to 3Analytics and are not covered by the MIT license.
