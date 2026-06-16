import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { getOverview, getCommands, getQuota, getDiscover } from './lib/sources.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.use(express.static(join(__dirname, 'public')));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  const route = (path, fn) => app.get(path, async (req, res) => {
    const source = req.query.source === 'demo' ? 'demo' : 'live';
    try {
      const result = await fn(source);
      res.json(result);
    } catch (err) {
      res.status(200).json({ data: null, error: err.message });
    }
  });
  route('/api/overview', getOverview);
  route('/api/commands', getCommands);
  route('/api/quota', getQuota);
  route('/api/discover', getDiscover);

  return app;
}

// Start only when run directly (not when imported by tests)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`TokenLedger on http://localhost:${port}`));
}
