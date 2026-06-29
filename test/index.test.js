import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectJsonLines, compactJsonLines, sampleJsonLines, formatReport } from '../src/index.js';

test('validates good jsonl and counts keys', () => {
  const r = inspectJsonLines('{"a":1}\n{"a":2,"b":3}\n');
  assert.equal(r.ok, true);
  assert.equal(r.summary.records, 2);
  assert.deepEqual(r.keys[0], { key: 'a', count: 2 });
});

test('reports bad lines and blank lines', () => {
  const r = inspectJsonLines('{"a":1}\n\nnope\n');
  assert.equal(r.ok, false);
  assert.equal(r.summary.errors, 2);
});

test('compacts and samples records', () => {
  const text = '{ "a" : 1 }\n[1,2]\n';
  assert.equal(compactJsonLines(text).output, '{"a":1}\n[1,2]\n');
  assert.equal(sampleJsonLines(text, 1).sample.length, 1);
});

test('formats reports', () => {
  const r = inspectJsonLines('{"a":1}\n');
  assert.match(formatReport(r, 'text'), /Records/);
  assert.match(formatReport(r, 'markdown'), /Top keys/);
  assert.doesNotThrow(() => JSON.parse(formatReport(r, 'json')));
});
