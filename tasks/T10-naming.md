# T10 — Naming engine (EN + FI)

**Needs:** T09. **Read:** `spec/04-naming.md` (whole file).

## Create
- `src/js/13-naming.js`: `Chem.naming.name(spec)` per spec 04: `{ok, errors, en:{full,parts}, fi:{full,parts}, trivial, explain}`. Put all Finnish/English tables (stems, alkyl, suffix forms, trivial names) in one clearly separated table block at the top; mark uncertain FI forms `// FI?`.
  - Join rules: concatenating `parts[].text` must equal `full`.
  - Locant rules per spec 04 (omit for small n; lowest-locant numbering; `groupPos`, `unsatPos` as given in spec).
  - `explain(part)` returns `{en,fi}` from `Chem.data.ui` keys `naming.explain.<kind>` with variables; for `stem` include carbon count (`but = 4 carbons` / `but = 4 hiiliatomia`), for `locant` ("number = position of the carbon that has the feature"), `saturation` (`-ane` all single bonds / `-ene` has C=C / `-yne` has C≡C), `ring` (`cyclo-` = carbons in a ring), `group` (link to the group name via `Chem.data.groups[group].term`), `alkyl` (alkyl = the part on the oxygen side), `connector`.
- `src/data/ui-naming.js`: all `naming.explain.*` strings (EN/FI) + `naming.kind.<kind>` short labels (ring, stem, saturation, locant, group, alkyl) EN/FI.
- Also expose `Chem.naming.suffixFor(group)` → `{en,fi}` and `Chem.naming.stemTable()` → array `{n, en, fi, alkylEn?, alkylFi?}` for the Naming tab prefix table (read from the table block).
- `test/naming.test.mjs`: every row of the literal test table in spec 04 (EN and FI) passes; trivial names per table; parts concatenation invariant over `Chem.gen.allSpecs()`; every `explain(part)` returns non-empty en and fi for all kinds; names for invalid specs return `ok:false`.
- Wire-up: ensure `Chem.gen.build(spec).mol.name` now returns real names (the lazy lookup from T09). Add a test.

## Acceptance
`npm run check` green; `Chem.naming.name({family:'chain',n:4,unsat:'ane',group:'alcohol',groupPos:2}).fi.full === 'butan-2-oli'`.

## Out of scope
UI. Any rule not listed (branching, multiple groups).
