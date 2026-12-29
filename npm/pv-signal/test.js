import test from 'node:test'; import assert from 'node:assert/strict';
import { disproportionality as f, scanReports } from './index.js';
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-3, `${x} != ${y}`);
test('hand-worked table', () => {
  const r = f({ a: 20, b: 80, c: 100, d: 1800 });
  near(r.prr, 3.8); near(r.ror, 4.5); near(r.expected, 6);
  near(r.chiSquare, 2000 * 27000 ** 2 / (100 * 1900 * 120 * 1880));
  near(r.ic, Math.log2(20.5 / 6.5)); assert.ok(r.meetsEvansCriteria);
  assert.ok(r.prrCI[0] < 3.8 && r.prrCI[1] > 3.8);
});
test('zero cells', () => {
  assert.equal(f({ a: 0, b: 5, c: 5, d: 90 }).prr, 0);
  assert.equal(f({ a: 5, b: 5, c: 0, d: 90 }).prr, Infinity);
  assert.equal(f({ a: 0, b: 5, c: 0, d: 90 }).prr, null);
});
test('bad input', () => { assert.throws(() => f({ a: -1, b: 1, c: 1, d: 1 })); assert.throws(() => f({ a: 0, b: 0, c: 1, d: 1 })); });
test('scan', () => {
  const rows = [...Array(5).fill({ product: 'X', event: 'rash' }), ...Array(5).fill({ product: 'Y', event: 'nausea' }), { product: 'Y', event: 'rash' }];
  const r = scanReports(rows); assert.equal(r.length, 3);
  const x = r.find(p => p.product === 'X'); assert.deepEqual([x.a, x.b, x.c, x.d], [5, 0, 1, 5]);
});
