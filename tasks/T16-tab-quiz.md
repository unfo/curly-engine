# T16 — Quiz tab UI

**Needs:** T15, T04. **Read:** `spec/06-quiz.md` (§UI), `spec/07-design.md`.

## Create
- `src/js/35-tab-quiz.js`: registers tab `quiz`. States: start → question → feedback → … → end. Follows spec 06 §UI: level select (1–3), topic checkboxes, start, stats table (accuracy/seen per topic from `Chem.storage.get().stats`), best streak, reset-progress with two-click confirm (no `confirm()`), question screen with progress `n/10` + streak, prompt rendering by `prompt.kind`, options in a 2×2 grid (structure options = SVG in a `<button>`; text options = text; multi = toggle buttons + "Check"), keyboard (1–4, Enter/Space), feedback (✓/✗ icons + color, explanation, match_product clue + highlighted groups), end screen (score, per-topic breakdown, review-mistakes list, new round).
  - Language switch mid-question re-renders in place; selection/feedback state preserved (state kept in a closure object, render() derives DOM).
  - Persistence: after each answer call `Chem.quiz.record`; update `bestStreak` and `rounds` via `Chem.storage.patch`.
  - Use `Chem.quiz` only; no logic duplication.
- `src/data/ui-quiz-tab.js`: UI strings EN+FI (blunt: "Start round", "Next", "Check", "Correct", "Wrong", "Score", …).
- `src/styles/33-quiz.css`: option grid, feedback states with icon + border style (not color-only), end screen table.
- `test/tab-quiz.test.mjs` (jsdom): full round of 10 by programmatically clicking options (seeded RNG injection point: `Chem.quiz.seed(n)` or `Chem.app` option — add the minimal hook in `14-quiz.js` if missing and note it): ends with score; stats persisted in the fake localStorage; keys 1–4 select; multi question toggling; language toggle mid-question keeps state; reset requires two clicks; no console errors; no `⟦` in either language.

## Acceptance
`npm run check` green. Manual-ish check: a round can be completed using only the keyboard.

## Out of scope
New question types, spaced repetition.
