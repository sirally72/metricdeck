# MetricDeck Architecture

MetricDeck is a local-first business analytics app for freelancers, founders,
and small businesses. All data stays in the browser — there is no backend, no
accounts, and no external transmission.

## Tech stack

- React 19.3.1, TypeScript (strict), Vite 8.4.0
- Tailwind CSS 3.4.17 (editorial neutral design system)
- Recharts 2.15.4 (trend and category visualizations)
- IndexedDB via idb 8.0.0 (client-side persistence)
- Vitest 5.1.2 + @testing-library (75 tests)
- wouter 3.3.5 (client-side routing)
- oxlint (linting)

## Directory layout

```
src/
  components/   Button, Input, Select, MetricCard, ThemeProvider, Layout
  hooks/        useTransactions, useSettings
  pages/        Overview, Analytics, Data, Reports, Settings
  services/     db.ts          (IndexedDB: transactions + settings)
  utils/        format.ts      (currency, dates, periods)
                validation.ts  (transaction + CSV row validation)
                csv.ts         (RFC 4180 import/export, formula-injection guard)
                id.ts          (id generation)
  test/         Vitest suites
```

## Data model

- `Transaction`: id, date (YYYY-MM-DD), description, amount, type, category,
  createdAt, updatedAt. Stored in the `transactions` IndexedDB store keyed by
  `id`, indexed by date/type/category/createdAt.
- `Settings`: id, theme ('light'|'dark'|'system'), currency, demoDataLoaded.
  Stored in the `settings` store keyed by `app-settings`.

## Key design decisions

- **Local-first**: IndexedDB is the source of truth. Demo data seeds on first
  load; nothing is ever sent over the network.
- **Theme**: `data-theme` attribute plus a Tailwind `dark` class, driven by
  ThemeProvider with system-preference support.
- **CSV import**: RFC 4180 quoted-field parsing; every row validated;
  duplicates (date + description + amount) skipped; formula-injection cells
  (`=`, `+`, `-`, `@`, tab prefixes) neutralized with a leading tab on export.
- **Validation**: transactions and CSV rows validated before write; errors
  reported per field.
- **Routing**: wouter `Switch`/`Route` with `Link` navigation.

## Verification

Run `.\verify-core.ps1` (or `npm run build`, `npm test`, `npm run lint`) — all
must exit 0. The suite requires 30+ tests (currently 75).

## Limitations

- Single-device: data persists in browser IndexedDB only; use Settings → Export
  Backup for portability.
- No multi-user sync, no cloud backend (by design, zero-cost requirement).
- Chart rendering relies on Recharts SVG in the browser.