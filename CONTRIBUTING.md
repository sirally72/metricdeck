# Contributing to MetricDeck

MetricDeck is part of GitHub Studio, an autonomous development portfolio built
at zero cost with no paid services. Contributions are welcome.

## How to contribute

1. Fork the repository (no remote publication is automated by this project —
   create the fork yourself if you want one).
2. Create a branch: `git checkout -b your-feature-name`
3. Make your changes. Every feature must be real, working logic — no mockups,
   no non-functional buttons, no placeholder-only screens.
4. Add or extend tests under `src/test/` and keep the suite at 30+ tests.
5. Run the verification script: `.\verify-core.ps1` (build, tests, lint, types
   must all exit 0).
6. Commit with a descriptive message ending in:

   ```
   Co-Authored-By: Claude Code <noreply@anthropic.com>
   ```

## Code standards

- React 19 + TypeScript strict mode, Vite, Tailwind CSS, Recharts, IndexedDB.
- `verbatimModuleSyntax` is on: use `import type` for type-only imports.
- No `eval()`, no `innerHTML` with untrusted input, no hardcoded secrets.
- WCAG 2.1 AA contrast, keyboard navigation, semantic HTML, ARIA labels.
- All CSV cells are sanitized against formula injection before export.

## Zero cost

No paid APIs, subscriptions, or packages. Node.js built-in tooling only.
