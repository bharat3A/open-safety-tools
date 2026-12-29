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
