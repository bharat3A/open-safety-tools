import test from 'node:test'; import assert from 'node:assert/strict';
import { parse, isValidFormat, rollUp, tally } from './index.js';
test('parse', () => { assert.deepEqual(parse(' a0102 '), { code: 'A0102', annex: 'A', annexTitle: 'Medical Device Problem', level: 2, parent: 'A01' }); assert.equal(parse('A01').parent, null); });
test('format', () => { for (const c of ['A', 'A1', 'H01', 'A01020304', '', null]) assert.equal(isValidFormat(c), false); });
test('roll up and tally', () => { assert.equal(rollUp('E010203', 2), 'E0102'); assert.throws(() => rollUp('zz')); assert.deepEqual(tally(['A0101', 'A0102', 'x']), { counts: { A01: 2 }, invalid: ['x'] }); });
