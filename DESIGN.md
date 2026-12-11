# Design Direction — MetricDeck

**Role:** UI/UX Designer  
**Status:** Approved  
**Date:** 2026-12-11

---

## Visual Identity

MetricDeck uses a "editorial neutral" aesthetic: sophisticated, calm, trustworthy. Designed for business owners who need clarity, not decoration.

### Colour Palette

All colours defined as Tailwind CSS variables in `src/index.css`.

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--bg` | `#ffffff` | `#0b0c10` | Page background |
| `--surface` | `#f4f5f7` | `#13151b` | Cards, elevated surfaces |
| `--text` | `#111827` | `#e5e7eb` | Primary text |
| `--text-secondary` | `#6b7280` | `#9ca3af` | Secondary text, captions |
| `--border` | `#e5e7eb` | `#272a33` | Borders, dividers |
| `--accent` | `#2563eb` | `#3b82f6` | Primary actions, links |
| `--accent-hover` | `#1d4ed8` | `#60a5fa` | Hover states |
| `--success` | `#15803d` | `#22c55e` | Positive values, profit |
| `--danger` | `#b91c1c` | `#ef4444` | Negative values, delete |
| `--warning` | `#b45309` | `#f59e0b` | Warnings, cautions |
| `--muted` | `#f3f4f6` | `#1f2026` | Subtle backgrounds |

### Typography

- **Headings:** `ui-serif` (Georgia, Times New Roman, serif) — editorial, authoritative
- **Body:** `ui-sans-serif` (system-ui, -apple-system, sans-serif) — clean, readable
- **Monospace:** `ui-monospace` — for numbers, codes, data values
- Scale: heading-1 (2.25rem), heading-2 (1.875rem), heading-3 (1.5rem), body (1rem), caption (0.875rem)

### Spacing System

8px grid: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80. Consistent padding and margins throughout.

### Breakpoints

- Mobile: < 640px
- Tablet: 640px – 1023px
- Desktop: ≥ 1024px

### Themes

- Light (default) and Dark
- CSS custom properties, switched via `data-theme` attribute on `<html>`
- Respects `prefers-color-scheme` system preference on first visit
- Theme toggle persists to IndexedDB

### Accessibility (WCAG 2.1 AA)

- Minimum 4.5:1 contrast for normal text, 3:1 for large text
- All interactive elements keyboard-focusable with visible focus rings
- ARIA labels on icon buttons, chart tooltips, and form controls
- Semantic HTML: `<main>`, `<nav>`, `<section>`, `<table>`, `<button>`, `<input>`
- `prefers-reduced-motion` respected — animations disabled or reduced

### Layout Structure

```
[Header: app title, theme toggle, user profile]
[Nav: Overview, Analytics, Data, Reports, Settings]
[Main: metric cards → charts → data table → actions]
[Footer: version, data location, export backup]
```

### Micro-interactions

- Hover lift on metric cards and table rows
- Focus-visible rings on all inputs/buttons
- Smooth theme transition (200ms, respects reduced motion)
- Confirmation dialog with backdrop blur for destructive actions
- Toast notifications for import/export/save operations

---

*Status: Approved | Reviewed: 2026-12-11*