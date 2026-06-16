# day22 — TokenLedger

A local web dashboard that visualizes RTK (Rust Token Killer) token-savings data.

## Panels
- **Savings overview** — KPIs + daily savings trend (`rtk gain --daily --format json`)
- **Top commands** — ranked by tokens saved (parsed from `rtk gain` text table)
- **Quota / $ impact** — monthly quota + estimated value (`rtk gain --quota`)
- **Missed savings** — opportunities from `rtk discover --format json`

## Run
```bash
npm install
npm start
# open http://localhost:3000
```

Use the **Live / Demo** toggle in the header to switch between your real RTK
data and a bundled sample dataset (`data/demo.json`).

## Test
```bash
npm test
```

## Notes
- Requires `rtk` on PATH for Live mode. Demo mode works without it.
- RTK does not expose the by-command breakdown or quota analysis as JSON, so
  those are parsed from `rtk gain` / `rtk gain --quota` text output.
- `cc-economics` is consumed opportunistically; when no ccusage data exists the
  quota panel falls back to `rtk gain --quota` figures.
