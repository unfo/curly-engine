# T15 — Quiz engine (pure logic)

**Needs:** T06, T07, T08, T09, T10. **Read:** `spec/06-quiz.md` (§Topics, §Question object, §Generation, §Tests). Skim `spec/04-naming.md` §Spec object only if needed.

## Create
- `src/js/14-quiz.js`: `Chem.quiz.make/round/check/weights/record` exactly per spec 06. No DOM. Seeded RNG via `Chem.util.mulberry32`.
  - Canonical option keys: for mol options, key = molecule id or generated-spec key; for name options, EN name string; for group options, group id. Options in a question must have unique keys AND visually-distinct structures: for structure options compute a structural signature `formula + '|' + sorted atom-element/degree/bond-order multiset hash` and require uniqueness.
  - Distractor builders: `nearSpecs(spec)` (vary chain length ±1/±2, group position, ene↔ane, group swap, chain↔ring) filtered through `Chem.gen.validate` and uniqueness; library-based for `match_product` (prefer molecules sharing ≥ 1 group with the answer; fall back to random distinct).
  - Groups confusion table for `spot_group`: `ester→[ether, carboxylic_acid, ketone]`, `ether→[ester, alcohol, ketone]`, `alcohol→[ether, phenol, carboxylic_acid]`, `ketone→[aldehyde, ester, amide]`, `aldehyde→[ketone, alcohol, carboxylic_acid]`, `amine→[amide, alcohol, ether]`, `amide→[amine, ester, carboxylic_acid]`, `carboxylic_acid→[ester, alcohol, aldehyde]`, `phenol→[alcohol, ether, aromatic]`, `aromatic→[alkene, phenol, alkyne]`, `alkene→[alkyne, aromatic, ether]`, `alkyne→[alkene, aromatic, ketone]`; fill with random groups if < 3 candidates are usable.
  - `explain`/`hint` keys: `quiz.explain.name`, `quiz.explain.group`, `quiz.explain.product`, `quiz.hint.suffix`, `quiz.hint.group` with vars (group term ids, suffixes, clue key refs). Strings in `src/data/ui-quiz.js` (EN+FI), including the labels used by the UI later (T16 may add more in its own file).
  - `Chem.quiz.record(topic, correct)` via `Chem.storage.patch` (stats nested).
- `test/quiz.test.mjs`: spec 06 §Tests (200 seeded generations per type and per level 1–3; uniqueness; valid answers; multi has ≥ 2 correct and 6 options), determinism (same seed → deep-equal question), `weights` monotonic, `record` accumulates, `round()` returns 10 questions with no duplicate prompts, mix includes ≥ 3 distinct types over a default round on many seeds.

## Acceptance
`npm run check` green; engine usable from Node without DOM.

## Out of scope
UI (T16).
