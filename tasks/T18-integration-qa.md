# T18 — Integration, QA, polish, PR

**Needs:** all previous, including T19–T22 (run last). **Read:** `spec/00-overview.md` (§Definition of done), `spec/01-architecture.md` (§Build), `spec/07-design.md` (§A11y). Open `STATUS.md` for known gaps.

## Do
1. Delete `src/js/36-placeholders.js`; confirm all 6 tabs are real.
2. `test/integration.test.mjs` (jsdom, both languages): visit every tab via `Chem.app.go` and via hash; no thrown errors, no `⟦` anywhere in `document.body.textContent`; cross-tab links work (Groups → Molecules deep link, Naming → Sandbox with spec); language toggle changes text in every tab; `<html lang>` tracks language; tab arrow-key navigation works.
3. Global coverage test (extend `test/coverage.test.mjs`): all `Chem.t` keys / `{{t:}}` ids / group `term`s / group `example`s resolve; every `{en,fi}` pair non-empty; every molecule has both-language `name` and `clue`.
4. Accessibility pass (static): all `<button>` have accessible names; all `svg.mol` have `<title>`; tabs have ARIA roles; contrast of tokens (compute WCAG ratio for `--ink` on `--bg` and `--panel`, `--ink-2` on `--panel`, in light and dark; fix tokens if < 4.5:1) via a small test.
5. Size/perf: `dist/chem-tutor.html` < 1.5 MB; first render (all tabs lazy) in jsdom < 1 s; library of molecules renders without noticeable freeze (no render of all molecule SVGs at load; Molecules tab list uses text rows, thumbnails lazily or not at all).
6. Fix any bugs found; keep fixes minimal and logged in `STATUS.md`.
7. Screenshots (optional): if `npx playwright install chromium` works, write `tools/screenshots.mjs` that opens `dist/chem-tutor.html` (file://) in light+dark and EN+FI, screenshots each tab to `docs/screens/<tab>-<lang>-<theme>.png`; run it; commit PNGs. If install fails, skip silently and note it in `STATUS.md`.
8. Repo `README.md`: what it is, how to open `dist/chem-tutor.html`, `npm run check`, how to add a molecule (roster → `smiles2mol.py` → check), how to add a term/string, project layout (10 lines).
9. `STATUS.md`: finalize — decisions, known gaps, FI terms flagged `// FI?` (grep them), "ideas for later" (5 bullets max).
10. `npm run check`, rebuild, commit `dist/`, push. Open the PR (`build/initial` → default branch) with a short description (what exists, how to open, known gaps, FI terms to review). If `gh` unavailable, note it.

## Acceptance
- Spec 00 §Definition of done fully met (or each miss listed in STATUS.md → Known gaps).
- Final report to orchestrator: ≤ 8 lines incl. PR URL (or branch name) and path to `dist/chem-tutor.html`.
