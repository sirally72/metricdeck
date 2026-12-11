# Project Specification — MetricDeck

**Role:** Product Architect  
**Status:** Approved  
**Date:** 2026-12-11

---

## 1. Project Overview

| Field | Value |
|-------|-------|
| Project Name | MetricDeck |
| Repository Name | metricdeck |
| Description | A local-first business analytics application for freelancers, founders and small businesses. Tracks revenue, expenses, net profit, and transactions with CSV import/export, analytics, and persistent local storage via IndexedDB. |
| Originality Statement | Original business analytics application built from scratch. Not a template, clone, or derivative of any existing dashboard product. All code, design, and data models authored for this workspace. |
| Target Audience | Freelancers, founders, small business owners who need simple, private financial analytics without cloud subscriptions. |
| Deployment Target | GitHub Pages (zero cost) / local-first PWA |
| Technology Stack | React, TypeScript (strict), Vite, Tailwind CSS, Recharts, IndexedDB (via idb), Vitest |

## 2. Goals & Success Criteria

- [ ] Functional local-first analytics app (not a static mockup)
- [ ] All 6 feature areas working: Overview, Analytics, Data Management, Reporting, Settings, Persistence
- [ ] 30+ meaningful automated tests passing
- [ ] Production build succeeds (`npm run build`)
- [ ] TypeScript strict mode compiles cleanly
- [ ] ESLint passes
- [ ] Responsive layouts (mobile/tablet/desktop)
- [ ] Light and dark themes
- [ ] Keyboard navigation and WCAG 2.1 AA baseline
- [ ] No credentials, no paid APIs, no external data transmission
- [ ] MIT LICENSE, professional README, .gitignore, CONTRIBUTING.md

**Definition of Done:** All 9 quality gates pass (PASS or NA), 30+ tests pass, git history reflects real milestones.

## 3. Features (User Stories)

| ID | Story | Acceptance Criteria | Priority |
|----|-------|---------------------|----------|
| F-01 | View revenue, expenses, net profit, transaction count, growth % on Overview | All metrics display correctly from local data | High |
| F-02 | Period-over-period comparison on Overview | Current vs previous period shown with delta | High |
| F-03 | Revenue and expense trend charts | Recharts line/bar charts render with real data | High |
| F-04 | Category breakdown | Donut/bar chart shows spending by category | High |
| F-05 | Interactive chart tooltips | Hover shows exact values | Medium |
| F-06 | Date ranges and custom filters | Filter transactions by date range | High |
| F-07 | CSV file import with column mapping | Upload CSV, map columns, preview before import | High |
| F-08 | Input validation on transactions | Invalid amounts/dates rejected with clear errors | High |
| F-09 | Duplicate detection | Duplicate transactions flagged on import | Medium |
| F-10 | Transaction edit/delete | Edit inline, delete with confirmation dialog | High |
| F-11 | Manual transaction creation | Add transaction via form | High |
| F-12 | Search, sorting, filtering | Search by description, sort by any column, filter by type/category | High |
| F-13 | Filtered CSV export | Export current view to CSV | High |
| F-14 | Summary report | Print-friendly summary layout | Medium |
| F-15 | Light/dark theme toggle | Persists preference, immediate switch | High |
| F-16 | Currency preference | Select currency symbol, persists | Medium |
| F-17 | Local data management | View stored data, import/export backup | Medium |
| F-18 | Reset demo data | Confirmation dialog, restores synthetic data | Medium |
| F-19 | IndexedDB persistence | Data survives page reload | High |
| F-20 | Demo experience | Labelled synthetic data, empty states, example CSV | High |

## 4. Design Direction

| Aspect | Specification |
|--------|--------------|
| Typography | Editorial: serif headings, sans-serif body, clear hierarchy |
| Colour palette | Sophisticated neutrals (slate, zinc, stone) with one accent |
| Spacing | Precise 8px grid, consistent alignment |
| Information hierarchy | Metrics cards → charts → tables → actions |
| Data viz | Recharts, functional (not decorative), tooltips, responsive |
| Micro-interactions | Hover states, focus rings, smooth transitions, confirm dialogs |
| Responsive | Mobile-first, breakpoint at 640px/1024px, collapsible nav |
| Themes | Light and dark, CSS variables, system preference detection |
| Accessibility | Keyboard nav, ARIA labels, focus management, contrast AA |
| Reduced motion | Respects `prefers-reduced-motion` |

**Avoid:** Generic AI dashboard aesthetics, excessive gradients, excessive rounded cards, glassmorphism, decorative non-functional charts, copied layouts, fake testimonials.

## 5. Constraints

- Zero-cost only — no paid APIs, subscriptions, or hosting
- No plagiarism — all original work
- No credentials committed
- Functional, not mockup
- Automated tests required (30+)
- Local-first: IndexedDB only, no backend, no external data transmission
- TypeScript strict mode

## 6. Known Limitations

- Single-user local data (no multi-user, no sync)
- IndexedDB storage limited by browser quota (~50-100MB typical)
- No user accounts or authentication
- CSV import limited to transaction-format files
- No mobile native app (PWA/responsive web only)

## 7. License

MIT

---

*Status: Approved | Reviewed: 2026-12-11 | Approved: Product Architect*