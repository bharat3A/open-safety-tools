/** Disproportionality statistics for one product-event pair.
 *  a: product & event, b: product & other events,
 *  c: other products & event, d: other products & other events. */
export function disproportionality({ a, b, c, d }) {
  for (const [k, v] of Object.entries({ a, b, c, d })) {
    if (!Number.isInteger(v) || v < 0) throw new RangeError(`${k} must be a non-negative integer`);
  }
  const n = a + b + c + d;
  if (a + b === 0 || c + d === 0) throw new RangeError('both product and comparator need at least one report');

  const prr = ratio(a * (c + d), c * (a + b));
  const ror = ratio(a * d, b * c);
  const prrSE = a && c ? Math.sqrt(1 / a - 1 / (a + b) + 1 / c - 1 / (c + d)) : null;
  const rorSE = a && b && c && d ? Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d) : null;

  const denom = (a + b) * (c + d) * (a + c) * (b + d);
  const diff = Math.max(0, Math.abs(a * d - b * c) - n / 2);
  const chiSquare = denom ? (n * diff * diff) / denom : 0; // Yates-corrected

  const expected = ((a + b) * (a + c)) / n;
  const ic = Math.log2((a + 0.5) / (expected + 0.5));
  // Closed-form approximation of the lower 95% credibility bound (Noren et al. 2013)
  const ic025 = ic - 3.3 * (a + 0.5) ** -0.5 - 2 * (a + 0.5) ** -1.5;

  return {
    n, expected, chiSquare, ic, ic025,
    prr, prrCI: ci(prr, prrSE),
    ror, rorCI: ci(ror, rorSE),
    meetsEvansCriteria: a >= 3 && prr !== null && prr >= 2 && chiSquare >= 4,
  };
}

/** Score every product-event pair in a list of {product, event} rows. */
export function scanReports(rows) {
  const pairs = new Map(), products = new Map(), events = new Map();
  const add = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
  for (const { product, event } of rows) {
    add(pairs, JSON.stringify([product, event])); add(products, product); add(events, event);
  }
  const out = [];
  for (const [key, a] of pairs) {
    const [product, event] = JSON.parse(key);
    const b = products.get(product) - a, c = events.get(event) - a;
    const d = rows.length - a - b - c;
    if (c + d === 0) continue; // only one product: nothing to compare with
    out.push({ product, event, a, b, c, d, ...disproportionality({ a, b, c, d }) });
  }
  return out.sort((x, y) => y.ic025 - x.ic025);
}

// 0/0 is undefined (null); x/0 is Infinity.
const ratio = (num, den) => (den === 0 ? (num === 0 ? null : Infinity) : num / den);
const ci = (est, se) => se === null ? null
  : [Math.exp(Math.log(est) - 1.96 * se), Math.exp(Math.log(est) + 1.96 * se)];
