export const ANNEXES = Object.freeze({
  A: 'Medical Device Problem',
  B: 'Type of Investigation',
  C: 'Investigation Findings',
  D: 'Investigation Conclusion',
  E: 'Health Effects - Clinical Signs and Symptoms or Conditions',
  F: 'Health Effects - Health Impact',
  G: 'Medical Device Component',
});
const PATTERN = /^([A-G])(\d{2}){1,3}$/;

/** Parse a code such as "A010203". Returns null when the format is wrong. */
export function parse(input) {
  const code = String(input ?? '').trim().toUpperCase();
  if (!PATTERN.test(code)) return null;
  const level = (code.length - 1) / 2;
  return { code, annex: code[0], annexTitle: ANNEXES[code[0]], level, parent: level > 1 ? code.slice(0, -2) : null };
}
/** Format check only: does not confirm the code is in the current IMDRF release. */
export const isValidFormat = (input) => parse(input) !== null;

/** Ancestor at the given level (1-3), or the code itself if already that broad. */
export function rollUp(input, level = 1) {
  if (![1, 2, 3].includes(level)) throw new RangeError('level must be 1, 2 or 3');
  const p = parse(input);
  if (!p) throw new TypeError(`Not an IMDRF code: ${input}`);
  return p.code.slice(0, 1 + 2 * level);
}
/** Count codes after rolling up. Badly formatted values go to `invalid`. */
export function tally(codes, level = 1) {
  const counts = {}, invalid = [];
  for (const c of codes) {
    if (!parse(c)) { invalid.push(c); continue; }
    const k = rollUp(c, level); counts[k] = (counts[k] ?? 0) + 1;
  }
  return { counts, invalid };
}
