'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Test the exact code shipped in the offline page, without a DOM or a second implementation.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const core = html.match(/<script\b[^>]*\bid=["']core["'][^>]*>([\s\S]*?)<\/script>/i);
assert.ok(core, 'Missing <script id="core"> in index.html');
const compare = vm.runInNewContext(core[1] + '\n;compare', {}, {
  filename: 'index.html#core',
  timeout: 2000,
});
assert.equal(typeof compare, 'function');

// Arrays from the VM have a different prototype. Copy only the public fields.
function check(result, expectedValues, expectedRows) {
  assert.ok(Array.isArray(result.values));
  assert.ok(Array.isArray(result.rows));
  assert.deepEqual(Array.from(result.values), expectedValues);
  assert.deepEqual(Array.from(result.rows, row => [row.line, row.value, row.reason]), expectedRows);
}

test('A − B trims whitespace, skips blank lines and preserves physical line numbers', () => {
  const a = '\r\n  007  \r\n \r北京\n 007\r  7 \n';
  check(compare(a, ' 北京 \n北京\n'), ['007', '007', '7'], [
    [2, '007', 'keep'], [4, '北京', 'match'], [5, '007', 'keep'], [6, '7', 'keep'],
  ]);
});

test('B − A uses B order and B line numbers, filtering before deduplication', () => {
  const b = 'C\n\nA\n B \nA\nC';
  check(compare('A', b, { mode: 'b-a', unique: true }), ['C', 'B'], [
    [1, 'C', 'keep'], [3, 'A', 'match'], [4, 'B', 'keep'],
    [5, 'A', 'match'], [6, 'C', 'duplicate'],
  ]);
});

test('intersection preserves A order and multiplicity, even when B repeats values', () => {
  const a = '乙\n甲\n乙\n丙';
  check(compare(a, '甲\n乙\n甲', { mode: 'intersection' }), ['乙', '甲', '乙'], [
    [1, '乙', 'keep'], [2, '甲', 'keep'], [3, '乙', 'keep'], [4, '丙', 'missing'],
  ]);
});

test('unique intersection marks every absent value missing', () => {
  const options = { mode: 'intersection', unique: true };
  check(compare('A\nX\nA\nX', 'A', options), ['A'], [
    [1, 'A', 'keep'], [2, 'X', 'missing'], [3, 'A', 'duplicate'], [4, 'X', 'missing'],
  ]);
});

test('unique alone keeps the first surviving occurrence and defaults to A − B', () => {
  check(compare('A\n B \nB\nA', 'A', { unique: true }), ['B'], [
    [1, 'A', 'match'], [2, 'B', 'keep'], [3, 'B', 'duplicate'], [4, 'A', 'match'],
  ]);
});

test('empty source and empty comparison column have distinct meanings', () => {
  check(compare(' \n\r\n', 'x'), [], []);
  check(compare('x', ''), ['x'], [[1, 'x', 'keep']]);
  check(compare('x', ' ', { mode: 'intersection' }), [], [[1, 'x', 'missing']]);
});

test('identifiers remain exact text, including long numbers, case and internal spaces', () => {
  const values = ['0005', '123456789012345678901', 'A01', 'A  B', 'Ａ', '1e3', '0'];
  const excluded = ['5', '123456789012345678902', 'a01', 'A B', 'A', '1000'];
  check(compare(values.join('\n'), excluded.join('\n')), values,
    values.map((value, i) => [i + 1, value, 'keep']));
});

test('special keys, embedded punctuation and markup remain text', () => {
  const values = ['__proto__', 'constructor', 'toString', '<b>test</b>', 'A-2', 'x@y', 'C++', 'A=B'];
  check(compare(values.join('\n'), '', { unique: true }), values,
    values.map((value, i) => [i + 1, value, 'keep']));
});

test('rejects unsafe spreadsheet prefixes after trimming, on either side', () => {
  for (const prefix of ['=', '+', '-', '@']) {
    const text = 'ok\r\n  ' + prefix + '1  ';
    assert.throws(() => compare(text, 'ok'), { code: 'UNSAFE_PREFIX' });
    assert.throws(() => compare('ok', text), { code: 'UNSAFE_PREFIX' });
  }
});

test('rejects multi-column input on either side, including blank and edge cells', () => {
  for (const text of ['x\ty', '\tx', 'x\t', '\t', 'ok\r\nx\ty\n', 'ok\n\t\n']) {
    assert.throws(() => compare(text, 'x'), { code: 'MULTI_COLUMN' });
    assert.throws(() => compare('x', text), { code: 'MULTI_COLUMN' });
  }
});

test('large synthetic lists retain order, source counts and the last line', () => {
  const ids = Array.from({ length: 20000 }, (_, i) => String(i).padStart(8, '0'));
  const evens = ids.filter((_, i) => i % 2 === 0);
  const result = compare(ids.join('\n'), evens.join('\n'));
  assert.deepEqual(Array.from(result.values), ids.filter((_, i) => i % 2 === 1));
  assert.equal(result.rows.length, ids.length);
  assert.equal(result.rows.at(-1).line, ids.length);
});

test('a single reference occurrence excludes every source occurrence of the same ID', () => {
  for (const unique of [true, false]) {
    const r = compare('x\nx', 'x', {unique});
    check(r, [], [[1, 'x', 'match'], [2, 'x', 'match']]);
    assert.equal(r.skipped, 2);
    assert.equal(r.duplicates, 0);
  }
});
