# MetricDeck

Local-first business analytics for freelancers, founders, and small businesses.
Built as part of GitHub Studio — zero cost, zero paid services, no backend, no
accounts. All data lives in your browser's IndexedDB and never leaves your
device.

## Features

- **Dashboard** — revenue, expenses, net profit, transaction count, and
  period-over-period growth vs. the previous period (Overview)
- **Analytics** — monthly income vs. expenses (bar chart) and category
  breakdown (pie chart) across all your data (Analytics)
- **Data management** — add, edit, and delete transactions; search, filter by
  type/category/date range; import and export CSV (Data)
- **Reports** — print-friendly summary report with filtered CSV export (Reports)
- **Settings** — light/dark/system theme, default currency, JSON backup, demo
  data reset (Settings)
- **Demo data** — loads a synthetic example dataset on first run so you can
  explore immediately

## Tech stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS · Recharts · IndexedDB
(idb) · Vitest · wouter · oxlint

## Getting started

```bash
# Install dependencies
npm install

# Dev server (http://localhost:5173)
npm run dev

# Production build (type-check + Vite bundle)
npm run build

# Run the full test suite (75 tests)
npm test

# Lint
npm run lint

# One-shot core verification (build, test, lint — all must exit 0)
powershell -ExecutionPolicy Bypass -File verify-core.ps1
```

## Verification gates

- TypeScript: `tsc -b` clean
- Build: Vite production bundle succeeds
- Tests: 75 passing (minimum 30 required)
- Lint: oxlint exit 0

See `ARCHITECTURE.md` for the data model and design decisions, and
`CONTRIBUTING.md` for contribution guidelines.

## Limitations

- Single device: data persists in browser IndexedDB only. Use Settings → Export
  Backup to save a JSON copy of your settings.
- No multi-user sync or cloud backend (by design, to stay zero-cost).
- Screenshots: see `screenshots/` (placeholder directory).

## License

MIT — see `LICENSE`.

Built with Claude Code.
