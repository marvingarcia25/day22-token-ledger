import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { runRtk, runRtkJson } from './runRtk.js';
import { parseCommandsTable, parseQuotaBlock } from './parse.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEMO_PATH = join(__dirname, '..', 'data', 'demo.json');

async function demo(key) {
  const json = JSON.parse(await readFile(DEMO_PATH, 'utf8'));
  return { data: json[key], error: null };
}

export async function getOverview(source) {
  if (source === 'demo') return demo('overview');
  const r = await runRtkJson(['gain', '--daily', '--format', 'json']);
  if (r.error) return r;
  return { data: { summary: r.data.summary, daily: r.data.daily || [] }, error: null };
}

export async function getCommands(source) {
  if (source === 'demo') return demo('commands');
  const r = await runRtk(['gain']);
  if (r.error) return { data: null, error: r.error };
  return { data: parseCommandsTable(r.stdout), error: null };
}

export async function getQuota(source) {
  if (source === 'demo') return demo('quota');
  const r = await runRtk(['gain', '--quota']);
  if (r.error) return { data: null, error: r.error };
  return { data: parseQuotaBlock(r.stdout), error: null };
}

export async function getDiscover(source) {
  if (source === 'demo') return demo('discover');
  return runRtkJson(['discover', '--format', 'json']);
}
