import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runBin, runBinJson } from '../lib/runRtk.js';

test('runBin captures stdout', async () => {
  const r = await runBin(process.execPath, ['-e', "process.stdout.write('hello')"]);
  assert.equal(r.error, null);
  assert.equal(r.stdout.trim(), 'hello');
});

test('runBinJson parses JSON stdout', async () => {
  const r = await runBinJson(process.execPath, ['-e', "process.stdout.write(JSON.stringify({a:1}))"]);
  assert.equal(r.error, null);
  assert.deepEqual(r.data, { a: 1 });
});

test('runBinJson returns error on non-JSON', async () => {
  const r = await runBinJson(process.execPath, ['-e', "process.stdout.write('not json')"]);
  assert.equal(r.data, null);
  assert.ok(r.error);
});
