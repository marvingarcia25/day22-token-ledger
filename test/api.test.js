import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';

async function withServer(fn) {
  const app = createApp();
  const srv = app.listen(0);
  await new Promise(r => srv.once('listening', r));
  const port = srv.address().port;
  try { await fn(port); } finally { srv.close(); }
}

test('GET /api/health returns ok', async () => {
  await withServer(async (port) => {
    const res = await fetch(`http://localhost:${port}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
  });
});

test('GET /api/overview?source=demo returns summary+daily', async () => {
  await withServer(async (port) => {
    const res = await fetch(`http://localhost:${port}/api/overview?source=demo`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.error, null);
    assert.equal(body.data.summary.total_commands, 412);
  });
});

test('GET /api/commands?source=demo returns rows', async () => {
  await withServer(async (port) => {
    const res = await fetch(`http://localhost:${port}/api/commands?source=demo`);
    const body = await res.json();
    assert.equal(body.data[0].command, 'rtk git status');
  });
});

test('GET /api/quota?source=demo returns tier', async () => {
  await withServer(async (port) => {
    const res = await fetch(`http://localhost:${port}/api/quota?source=demo`);
    const body = await res.json();
    assert.equal(body.data.tier, 'Max 20x');
  });
});

test('GET /api/discover?source=demo returns supported list', async () => {
  await withServer(async (port) => {
    const res = await fetch(`http://localhost:${port}/api/discover?source=demo`);
    const body = await res.json();
    assert.ok(body.data.supported.length > 0);
  });
});
