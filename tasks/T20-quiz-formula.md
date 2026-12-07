# T20 — Formula quiz types + "Count atoms" card

**Needs:** T15, T16, T04, T11, T19. **Read:** `spec/06-quiz.md` (§Topics, structure_to_formula, name_formula_pair, §UI round options), `spec/05-tabs.md` (§Basics item 8), `spec/03-renderer.md` (§Ball style).

## Do
1. `src/js/14-quiz.js` (or `14b-quiz-formula.js` if file > 500 lines): add types `structure_to_formula` and `name_formula_pair` with generation per spec 06, distractor rules, canonical keys (element-count multiset for formulas; `name|formula` for pairs), explanation vars (`counts`, `formulaDisplay`, `clue`), level handling, topic stats keys. Include them in default round mix (weights as for other topics). Public API unchanged.
2. `src/data/ui-quiz-formula.js`: EN+FI strings (`quiz.topic.structure_to_formula`, `quiz.topic.name_formula_pair`, prompts, `quiz.explain.counts` with `{counts}`, `quiz.hint.carbons`, `quiz.view.ball|skeletal`, legend caption).
3. `src/js/35-tab-quiz.js` (+ small helper file if needed): render these two question kinds — structure shown with `draw.svg(mol,{style})` + `Chem.draw.legend` under it in ball view; options as text buttons (`Name ↔ Formula` pair rendered `Name — H₃PO₄` using `formulaHtml`); topic checkbox rows for the two new topics; round option "view: ball | skeletal" (default ball for these types, persisted via `Chem.storage.patch({view})`); stats table lists the new topics.
4. Basics tab: add section 8 "Count atoms → formula" at the marked insertion point in `src/js/30-tab-basics.js` per spec 05, strings in `src/data/ui-basics-count.js`.
5. Tests: extend `test/quiz.test.mjs` (200 seeded generations per new type; unique option keys; exactly one correct; distractor formulas differ as element-count multisets; level 1 only ≤ 8 heavy atoms; pair distractors include ≥ 1 mixed pair on levels 2–3); extend `test/tab-quiz.test.mjs` (answer one of each new type; ball legend present; view toggle changes SVG; EN/FI no `⟦`); extend `test/tab-basics.test.mjs` (8 `<details>` now; count line for methanol reads `C 1 · H 4 · O 1`).

## Acceptance
`npm run check` green. A full default round can include the new types and is completable by keyboard.

## Out of scope
Ozone / charged species, 3D rotation.
