# 06 Quiz

Files: logic `src/js/14-quiz.js` (`Chem.quiz`, pure, testable) · UI `src/js/35-tab-quiz.js` · UI strings `src/data/ui-quiz.js`.

## Topics (stats keys)
`name_to_structure`, `structure_to_name`, `spot_group`, `match_product`, `structure_to_formula`, `name_formula_pair`, `name_to_formula`. Stats stored per topic in `Chem.storage` (`seen`, `correct`).

## Question object (language-neutral; UI renders text via i18n)
```js
{ id:'q-17', type:'structure_to_name', topic:'structure_to_name',
  prompt: { kind:'mol'|'name'|'group'|'product', ... },   // what is shown
  options:[ {kind:'name'|'mol'|'group'|'product', ref:..., labelEn, labelFi} ... ],  // 3–4 options
  answer:[1],            // indices of correct options (1 for single, ≥1 for multi)
  multi:false,
  explain:{ key:'quiz.explain.group', vars:{...} },   // short explanation shown after answering
  hint:{ key:'quiz.hint.suffix', vars:{...} } | null
}
```
`prompt.kind='mol'` → `{molId}` for library molecules or `{spec}` for generated ones. Options with `kind:'mol'` carry `{molId}` or `{spec}`.

## Generation (`Chem.quiz.make(type, rng, opts)`; deterministic with seeded RNG)
- **name_to_structure** (generated molecules via `gen`/naming): show EN/FI name (current lang), pick the structure among 4. Distractors: specs differing in one aspect (chain length ±1, alcohol position, ene vs ane, group swapped) — all distinct molecules (distinct formula or distinct structure), never identical to the answer. Difficulty level `opts.level` 1–3 selects pool (L1: alkanes/cycloalkanes/simple alcohol; L2: + ene/yne, ketone/acid/amine/aldehyde; L3: + ester, positions).
- **structure_to_name**: reverse; options are names (each of the 4 differs by exactly one name part where possible).
- **spot_group**: show library or generated molecule with ONE group highlighted → pick group name among 4 (distractors from groups with similar look: ester/ether/acid/ketone confusions first). Variant `multi:true`: "which groups does this molecule contain?" show molecule without highlight; options = 6 group names; correct = set present (≥ 2 groups; use library molecules with 2–4 groups). Highlights revealed after answer.
- **match_product**: library molecules in categories medicine/everyday/food/controlled (controlled included, treated like any other). Show product name (current lang) → pick structure among 4 (distractors from library, share ≥ 1 group with the answer if possible), or reverse (structure → pick product name). After answer: show the molecule's `clue` + highlight its key groups. A `hint` button before answering reveals ONE group name present (not which atoms).
- **structure_to_formula** (any library molecule with ≤ 25 heavy atoms; Level 1: ≤ 8 heavy atoms): show structure (default `style:'ball'` with legend chips; a round option "Skeletal view" switches), pick the molecular formula (`formulaDisplay`) among 4. Distractors: ±1 H, ±1 C (or O/N), swapped element (O↔N, C↔O), formula of another library molecule; all four distinct as element-count multisets. Explanation: atom counts per element (`C 2 · H 6 · O 1`) + formula; level 1 hint reveals the carbon count only.
- **name_formula_pair** (puzzle style "Molecular Monikers"): show structure; options are 4 `Name ↔ Formula` pairs. Correct = consistent pair for the structure. Distractors: other molecules' consistent pairs and mixed pairs (right name + a wrong formula, wrong name + right formula); at most 1 mixed pair among distractors on level 1. Explanation = 1–2 reading hints: the molecule's `clue` + atom counts.
- **name_to_formula** (no structure; vocabulary drill): common name (current language) → pick formula among 4 (`formulaHtml`), or reverse (formula → pick name; 50/50 per question). Pool: library molecules with `formulaDisplay` + `Chem.data.saltDeck`. Level 1: covalent molecules ≤ 5 heavy atoms; level 2: all covalent; level 3: + salt deck. Distractors: other pool members' formulas plus near-miss variants (±1 H, swapped element). Explanation: for deck entries the ion breakdown (`Na⁺ + Cl⁻`), for molecules the atom counts.
- No repeats within a round; round = 10 questions; mix of types by default, weighted toward topics with lower accuracy (weight = 1 + (1 − acc)·2, unseen topic acc = 0.5).
- Public API:
  - `Chem.quiz.make(type, rng, opts)` → question
  - `Chem.quiz.round(rng, opts)` → array of 10 questions
  - `Chem.quiz.check(q, selectedIndices)` → `{correct:boolean, correctIdx:number[]}`
  - `Chem.quiz.weights(stats)` → `{topic:weight}`
  - `Chem.quiz.record(topic, correct)` → updates storage stats

## UI
- Start screen: level select (1/2/3), topic filter checkboxes (all on by default), "Start round", stats table (per topic: accuracy %, seen), best streak, "Reset progress" (confirm via second click, no `confirm()`).
- Question screen: progress `3/10`, streak counter, prompt, options as big buttons in a 2×2 grid (structures as SVG inside buttons; names as text). Keyboard: 1–4 select, Enter/Space = submit / next. Multi: toggle then "Check".
- After answer: correct highlighted green, chosen-wrong red (also with ✓/✗ icons, not color-only), explanation line + (match_product) clue; "Next" button. 
- End: score `7/10`, per-topic breakdown for this round, "Review mistakes" list (re-show structure + correct answer, no re-quiz), "New round".
- Language switch mid-question re-renders in place without losing state.
- Persist stats after each answer (try/catch via `Chem.storage`).
- Round options: level, topics, view style (ball | skeletal) for the two formula types.
- Distractor structures must visually differ (never two options with identical drawing); option order shuffled with the seeded RNG.

## Tests (T15)
- 200 seeded generations per type: no exception; options unique by canonical key (formula+structure signature or name); answer index valid; exactly the declared number of correct options; multi has ≥ 2 correct.
- `check` correctness; `weights` monotonic (lower accuracy → higher weight).
