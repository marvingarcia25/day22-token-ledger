import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getOverview, getCommands, getQuota, getDiscover } from '../lib/sources.js';

test('demo overview comes from demo.json', async () => {
  const r = await getOverview('demo');
  assert.equal(r.error, null);
  assert.equal(r.data.summary.total_commands, 412);
  assert.ok(Array.isArray(r.data.daily));
});

test('demo commands are ranked rows', async () => {
  const r = await getCommands('demo');
  assert.equal(r.error, null);
  assert.equal(r.data[0].command, 'rtk git status');
});

test('demo quota has tier', async () => {
  const r = await getQuota('demo');
  assert.equal(r.error, null);
  assert.equal(r.data.tier, 'Max 20x');
});

test('demo discover has opportunities', async () => {
  const r = await getDiscover('demo');
  assert.equal(r.error, null);
  assert.ok(r.data.supported.length > 0);
});
