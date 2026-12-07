# T22 — Salt/mineral deck + name→formula quiz

**Needs:** T15, T16, T14, T19, T21. **Read:** `spec/02-data-schemas.md` (§Salt/mineral deck), `spec/06-quiz.md` (§name_to_formula, §UI), `spec/05-tabs.md` (§Molecules tab addition).

## Do
1. `src/data/saltdeck.js`: `Chem.data.saltDeck` with the 10 entries in spec 02 (EN+FI names, chem names, `formula`, `formulaDisplay`, `ions` or `network`, `clue` EN+FI). Charges stored as `'+','-','2+','2-','3+'`; render with superscript text helper `Chem.mol.ionHtml(ion)` (add to `10-mol.js`; test: `HCO3-` → `HCO<sub>3</sub><sup>−</sup>`). Mark uncertain FI names `// FI?`.
2. Validation: extend `tools/validate-molecules.mjs` to check the deck: unique ids, both-language fields, formula element counts equal Σ ions (skip `network`), net charge zero.
3. `src/js/14-quiz.js` (or `14c-quiz-name-formula.js`): add `name_to_formula` per spec 06 (both directions, levels, distractors, explanation keys), include in the default round mix, stats topic key. Strings in `src/data/ui-quiz-deck.js` (EN+FI).
4. Quiz tab (`35-tab-quiz.js` or helper): render the new type as text-only question + 4 option buttons; topic checkbox; stats row.
5. Molecules tab (`33-tab-molecules.js` or helper `33b-deck.js`): the "Salts & minerals" `<details>` section per spec 05; search also matches deck entries; strings in `src/data/ui-deck.js`.
6. Tests: `test/saltdeck.test.mjs` (data rules above), extend `test/quiz.test.mjs` (200 seeded generations: unique option keys, one correct, level 1 never includes deck entries, level 3 can), extend `test/tab-quiz.test.mjs` and `test/tab-molecules.test.mjs` (deck section renders, search "ruokasuola"/"table salt" finds NaCl, EN/FI no `⟦`).

## Acceptance
`npm run check` green.

## Out of scope
Drawing crystals/ions, charges in the structure renderer.
