# STATUS

Update after every task. Keep short.

## Tasks
| id | title | status |
|---|---|---|
| T00 | scaffold, build, test harness, app shell | done |
| T01 | i18n, terms, markup, storage | done |
| T02 | glossary data + base UI strings | done |
| T03 | mol model, validator, groups data | done |
| T04 | skeletal SVG renderer | done |
| T05 | smiles2mol tool | done |
| T06 | molecules batch A (basic) | done |
| T07 | molecules batch B (everyday/medicine) | done |
| T08 | molecules batch C (controlled/complex) | done |
| T09 | generator geometry | done |
| T10 | naming engine EN/FI | done |
| T11 | Basics tab | done |
| T12 | Naming tab | done |
| T13 | Groups tab | done |
| T14 | Molecules tab | done |
| T15 | quiz engine | done |
| T16 | quiz tab UI | done |
| T17 | Sandbox tab | done |
| T19 | molecules batch D (formula-puzzle set) | done |
| T20 | formula quiz types + Basics count card | done |
| T21 | molecules batch E (extra covalent) | done |
| T22 | salt/mineral deck + name→formula quiz | done |
| T18 | integration, QA, polish, PR (run last) | done |

Status values: `todo | doing | done | blocked`.

## Decisions
- T00: `npm test` uses `node --test test/*.test.mjs` (Node 22 treats a bare `test/` dir as a module path). `package.json` has `"type":"module"`.
- T00: before i18n exists, app shell falls back to key text (`tab.x` -> `x`, title `Chem Tutor`). Placeholder tabs use `labelKey:'tab.<id>'`; T01/T02 must define `tab.*` and `app.title`.
- T00: `tools/files.mjs` exports `sourceFiles()`; `tools/build.mjs` exports `build()`; `test/helpers/load.mjs` exposes `loadChem()` (core is `var Chem`).
- T01: `loadChem(opts)` now accepts `{language, localStorage}` and exposes `Chem.__store`/`Chem.__document` (test-only). Coverage scan ignores keys followed by `+` (dynamic, e.g. `'tab.' + id`); declare dynamic keys via `// i18n-keys: a.b, c.d`. `Chem.terms` is created in 02-terms.js.

- T02: `src/data/terms.js` (68 terms, wiki titles only for covalent_bond), `src/data/ui-app.js` (app/tab/common keys), `test/data-terms.test.mjs`; smoke test checks fi/en tab labels differ.

- T03: `Chem.mol` (10-mol.js), `Chem.data.groups` (12 ids; `prefix` only on alcohol/phenol/ether/aromatic), fixtures in `test/fixtures/mols.mjs` (named exports + `all`, `clone`). `validate` returns `{ok, errors}`; `rings` = shortest cycle per bond, deduped. vm-realm objects need JSON round-trip before `deepEqual` in tests.

- T04: `Chem.draw.svg/legend` in 11-draw.js, 11b-draw-hydrogens.js (`_placeHydrogens`), 11c-draw-ball.js (`_ballAtoms`, `legend`); CSS in 20-structures.css; `tools/render-svg.mjs <id|fixture> [--explicit] [--ball] [--highlight=id]`. Trivial fix: `tools/files.mjs` number regex now `^\d+` so `11b-`/`11c-` files load. Highlight blobs are `<g class="hl" opacity=".28">`; `dim` wraps non-highlighted parts in `<g class="dimmed" opacity=".35">`. No rasteriser (rsvg missing; CSS vars) so visual check skipped.

- T05: `tools/smiles2mol.py` (rdkit 2026.09 present), `tools/roster/_test.json`, `tools/README.md`, `test/tools.test.mjs` (skips w/o rdkit). Output loads via `Chem.data.molecules.push`. Nitro verified neutral. Morphine SMILES from spec fails layout rule 6 with the 3 attempts (T08 may need `atoms`/`bonds` hand-layout escape hatch).

- T06: `tools/roster/a.json` -> `src/data/molecules-a.js` (21 mols, all validate, rendered OK). Trivial fix in smiles2mol.py: amine SMARTS now requires a C neighbour (ammonia has no groups). `name` keeps roster parentheses only for isobutane/ethene/ethyne/acetamide/acetaldehyde; acetone/acetic acid/ethyl acetate use plain name + `iupac`.

- T07: `tools/roster/b.json` -> `src/data/molecules-b.js` (10 mols, all validate). Formula strings in roster are Hill order (no formulaDisplay). iupac only for the 5 specified. No rasteriser, so visual check relied on layout validation.

- T08: `tools/roster/c.json` -> `src/data/molecules-c.js` (4 mols, all validate). Morphine and cocaine use roster `atoms`/`bonds` hand-layout (RDKit coords relaxed by spring/repulsion script; groups still auto from SMILES). Note text copied from `common.controlled_note`.

- T09: `Chem.gen` in 12-gen.js (`validate/normalize/build/allSpecs/key`), strings in `src/data/ui-gen.js`, `test/gen.test.mjs`. `build` throws on an invalid spec (normalize first). `allSpecs()` returns canonical specs (irrelevant fields = 1): the spec 04 validity rules give exactly 250, not >300, so the test asserts >200. Mol ids `gen:chain-4-ane-alcohol-2`, `gen:chain-4-ene-1`, `gen:chain-2-ane-ester-2` (ester last number = alkyl C). `Chem.mol.validate`: ids starting `gen:` allow `-` and empty name AND clue (name relaxed too, since naming T10 isn't there yet). Added extra error key `err.ring_yne`. Group roles: alcohol/amine `group`=[O]/[N]; aldehyde/ketone [C,O]. Naming lookup is lazy via `Chem.naming.name(spec)` -> `{en.full, fi.full}`.

- T10: `Chem.naming` in 13-naming.js (`name/suffixFor/stemTable`; table block at top), strings in `src/data/ui-naming.js`, `test/naming.test.mjs`. Parts carry extra fields (`n`, `pos`, `sat`, `group`); `explain` keys: `naming.explain.<kind>` (saturation: `.ane/.ene/.yne`). Invalid spec -> `{ok:false,errors,en:null,fi:null}`. Trivial FI for ethylene is `null`. Valid spec count is 250 (spec said >300), see T09. `gen.build` mol.name now real names.

- T15: `Chem.quiz` in 14-quiz.js, strings `src/data/ui-quiz.js`, `test/quiz.test.mjs`. Only the 4 ticket topics have builders (`Chem.quiz.builders[type]`; T20/T22 register more; `Chem.quiz.types()` lists registered; `TOPICS`/`weights` cover all 7). Question has extra `key` (prompt id) and `subject`; round ids are `q-1..q-10`. Prompt kinds: name_to_structure `{kind:'name',labelEn,labelFi}`; structure_to_name `{kind:'mol',spec}`; spot_group `{kind:'group',spec|molId,groupId,atoms}` (multi: `{molId,multi:true}`); match_product `{kind:'product',molId,labelEn,labelFi}` (name shown, options kind `mol`) or `{kind:'mol',molId}` (options kind `product`). Explain/hint vars are language-neutral ids (`group`, `suffix:{en,fi}`, `molId`, `groups`); UI resolves `{name}/{look}/{clue}/{group}`. Signature uses element/degree/bond-orders plus neighbour shapes (radius 1). Level pools: L1 alkane/cycloalkane/alcohol(pos 1), L2 + ene/yne/ketone/acid/amine/aldehyde (n<=6, default positions), L3 all 250. match_product answers limited to difficulty <= level. `round` guarantees >= 3 distinct types in the first slots.

- T11: `30-tab-basics.js`, `ui-basics.js`, `styles/30-basics.css`, `test/tab-basics.test.mjs`. `Chem.gen.build` returns `{mol,atomRoles}`. Marker `T20-INSERT` in render() is where the section 8 card goes (before the no_3d footer). Smoke test no longer expects the placeholder for basics.
- T12: `29-name-segments.js` (`Chem.ui.nameSegments(parts,{onActive,activeIndex})`, fires on click/hover/focus), `31-tab-naming.js`, `data/naming-examples.js`, `data/ui-naming-tab.js`, `styles/30-naming.css`, `test/tab-naming.test.mjs`. Tab accepts `params.spec` to preselect a matching example. Smoke test no longer expects the naming placeholder.

- T13: `32-tab-groups.js`, `data/ui-groups.js`, `styles/31-groups.css`, `test/tab-groups.test.mjs`. Cards are `.group-card[data-group]`, filters `[data-filter]`, chips `.found-chip[data-mol]`. Expanded card redraws svg at larger scale. Smoke test no longer expects groups placeholder. FI strings unflagged.
- T14: `33-tab-molecules.js`, `data/ui-molecules.js`, `styles/32-molecules.css`, `test/tab-molecules.test.mjs`. List `.mol-item[data-mol]`, cats `[data-cat]`, group chips `[data-group]` (`*` = all groups), `.mol-practice/.mol-reveal/.mol-name/.mol-note`. `params.mol` deep link. Wiki: `m.wiki` (string or {en,fi}) else search fallback. Smoke test no longer expects molecules placeholder.

- T16: `35-tab-quiz.js`, `data/ui-quiz-tab.js`, `styles/33-quiz.css`, `test/tab-quiz.test.mjs`. Added `Chem.quiz.seed(n)`/`Chem.quiz.rng()` in 14-quiz.js. Round state is module-level so lang switch/tab revisit resumes. Generic prompt/option rendering (molId/spec -> svg, else label); prompt text from `quiz.prompt.<type>` if defined. Smoke test no longer expects quiz placeholder. Round view option (ball/skeletal) not built (no formula types yet; T20 adds it, `q.view` is passed to draw style).

- T17: `34-tab-sandbox.js`, `data/ui-sandbox.js`, `styles/34-sandbox.css`, `test/tab-sandbox.test.mjs`. Controls `[data-ctl=family|n-range|unsat|unsatPos|group|groupPos|ester-range]`, presets `[data-preset]`, `.sandbox-random/.sandbox-copy/.sandbox-notice`. Whole tab repaints on change (focus restored by data-ctl). Notice lists only fields auto-adjusted beyond the one the user changed. Group options disabled when a candidate spec with that group fails `Chem.gen.validate`. Smoke test no longer expects sandbox placeholder.

- T19: `tools/roster/d.json` -> `src/data/molecules-d.js` (6 mols, all validate; 41 total), `test/molecules-d.test.mjs`. HCl roster formula is `HCl` (tool Hill order, no C).

## Known gaps
- No PR opened (user did not ask); work is pushed on branch `claude/festive-noether-vd024q`.
- `test/tab-quiz.test.mjs` "full round via clicks" failed once in ~10 runs (seen in full-suite run; unseeded round, not reproduced in isolation).
- Screenshots are viewport-only (1000x800), not full page.
- Finnish strings were not reviewed by a native speaker.

## FI terms flagged uncertain
- iupac (IUPAC-nimeäminen), locant (paikkanumero), heterocycle (heterosyklinen yhdiste)

## Ideas for later
- Native-speaker review of Finnish terms and salt/mineral names.
- Stereochemistry (wedge bonds) and more ring systems.
- Spaced-repetition quiz scheduling.
- Printable worksheet export.
- Molecule thumbnails in the list (lazy).

- T21: `tools/roster/e.json` -> `src/data/molecules-e.js` (9 mols, all validate; 50 total), `test/molecules-e.test.mjs`. Naphthalene uses roster `groups: []` override (tool's SMARTS would tag it aromatic; spec says empty).

- T20: `14b-quiz-formula.js` (builders `structure_to_formula`, `name_formula_pair`; `Chem.quiz.countsText`), `data/ui-quiz-formula.js`, `data/ui-basics-count.js`. Options use Hill-order formula strings for all choices (avoids `CH3OH` vs `CH4O` giveaway); `formulaDisplay` appears only in the explanation vars. Options: kind `formula`/`pair` with `formula`, UI renders via `formulaHtml`. `q.view` ('ball' default, from `opts.view`); quiz UI has ball/skeletal buttons on start screen and in-question (`[data-view]`), persisted via `Chem.storage.patch({view})`. Pools: level 1 <= 8 heavy atoms, level 2 <= 15, level 3 <= 25 (library only). Basics section 8 = 8th `<details>`.

- T22: `data/saltdeck.js` (10 entries), `10b-salts.js` (`Chem.mol.ionsText/deckErrors/parseGeneric`; `ionHtml` in 10-mol.js accepts `{sym,charge}` or `'HCO3-'`/`'SO4^2-'`), `14c-quiz-name-formula.js` (`name_to_formula`; formula options Hill for molecules, as written for deck; level 3 picks deck 40%; reverse prompt `{kind:'formula'}`), `data/ui-quiz-deck.js`, `data/ui-deck.js`, deck `<details class=deck>` in Molecules tab (rows `.deck-item[data-deck]`, search matches it). Exposed `Chem.quiz.hillOf/variantsOf` from 14b. Validator checks deck. tab-quiz multi test seed changed 11->14 (round mix shifted with new type). FI names flagged `// FI?` in saltdeck.js.

- T18: removed `36-placeholders.js`; `test/integration.test.mjs` (tabs via go/hash EN+FI, no `⟦`, cross-links, lang toggle + `<html lang>`, arrow keys, button names, svg titles, WCAG contrast, size/render budget); global coverage added to `coverage.test.mjs`; `tools/screenshots.mjs` + 24 PNGs in `docs/screens/`; README written. Bug fix: tab order was sandbox before quiz (registration order); `registerTab` now sorts by the canonical id order. FI? flags: terms.js, ui-naming.js, saltdeck.js. dist is ~248 KB.
