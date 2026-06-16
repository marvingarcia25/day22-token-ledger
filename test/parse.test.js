import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommandsTable, parseQuotaBlock } from '../lib/parse.js';

const FIXTURE = `
By Command
───────────────────────────────────────────────────────────────────────
  #  Command                   Count  Saved    Avg%    Time  Impact
───────────────────────────────────────────────────────────────────────
 1.  rtk ls -la C:/Users/m...      1    240   43.9%    42ms  ██████████
 2.  rtk git status                1    172   53.9%   829ms  ███████░░░
 3.  rtk git commit                1     46   93.9%   160ms  ██░░░░░░░░
 4.  rtk git add docs/supe...      1     35   79.5%    98ms  █░░░░░░░░░
───────────────────────────────────────────────────────────────────────
`;

test('parses each command row', () => {
  const rows = parseCommandsTable(FIXTURE);
  assert.equal(rows.length, 4);
  assert.deepEqual(rows[0], {
    rank: 1, command: 'rtk ls -la C:/Users/m...', count: 1,
    saved: 240, avgPct: 43.9, timeMs: 42,
  });
  assert.equal(rows[1].command, 'rtk git status');
  assert.equal(rows[1].saved, 172);
});

test('converts seconds to ms', () => {
  const rows = parseCommandsTable(' 1.  rtk slow cmd               1    500   50.0%   1.1s  ██████████');
  assert.equal(rows[0].timeMs, 1100);
});

test('returns empty array when no table', () => {
  assert.deepEqual(parseCommandsTable('no table here'), []);
});

const QUOTA_FIXTURE = `
Tokens saved:      493 (51.4%)
Monthly Quota Analysis
──────────────────────────────────────────────────────────
Subscription tier: Max 20x ($200/mo)
Estimated monthly quota: 120.0M
Tokens saved (lifetime): 493
Quota preserved:   0.0%
`;

test('parses quota block', () => {
  const q = parseQuotaBlock(QUOTA_FIXTURE);
  assert.equal(q.tier, 'Max 20x');
  assert.equal(q.tierPriceUsd, 200);
  assert.equal(q.monthlyQuota, '120.0M');
  assert.equal(q.monthlyQuotaTokens, 120_000_000);
  assert.equal(q.tokensSaved, 493);
  assert.equal(q.quotaPreservedPct, 0.0);
  assert.ok(Math.abs(q.estimatedValueUsd - (493 / 120_000_000 * 200)) < 1e-9);
});

test('parses K/M/B suffixed lifetime tokens', () => {
  const q = parseQuotaBlock(`
Monthly Quota Analysis
Subscription tier: Max 20x ($200/mo)
Estimated monthly quota: 120.0M
Tokens saved (lifetime): 1.0K
Quota preserved:   0.0%
`);
  assert.equal(q.tokensSaved, 1000);
});

test('parseQuotaBlock returns nulls when block missing', () => {
  const q = parseQuotaBlock('nothing here');
  assert.equal(q.tier, null);
  assert.equal(q.monthlyQuotaTokens, null);
});
