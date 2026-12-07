# T03 — Molecule model, validator, groups data

**Needs:** T00, T02. **Read:** `spec/02-data-schemas.md`, `spec/03-renderer.md` (§Chem.mol API only), `spec/08-glossary.md` (§Group → suffix table).

## Create
- `src/js/10-mol.js`: `Chem.mol` — `implicitH, formula, formulaDisplay, formulaHtml, counts, neighbors, rings, validate, byId, all, byCategory, groupsOf` per spec 03 and validation rules per spec 02. Elements C,N,O,S,P,Cl with the multi-valence table in spec 02 (e.g. N(=O)=O → 0 H; P(=O)(O)(O)O → H on the three O; Cl alone → 1 H; single-atom molecules valid). Group precedence constant exported as `Chem.mol.GROUP_ORDER`. Allowed categories exported as `Chem.mol.CATEGORIES`.
- `src/data/groups.js`: `Chem.data.groups` for the 12 ids per spec 02 + 08: `{term, suffix:{en,fi}, prefix?:{en,fi}, color:'--g-<id>', acidBase, look:{en,fi}, example}`. `look` ≤ 100 chars per language, concrete visual cue (e.g. alcohol: "O–H on a carbon with only single bonds" / FI equivalent). Examples: alcohol→ethanol, ether→diethyl_ether, aldehyde→acetaldehyde, ketone→acetone, carboxylic_acid→acetic_acid, ester→ethyl_acetate, amine→methylamine, amide→acetamide, alkene→ethene, alkyne→ethyne, aromatic→benzene, phenol→phenol.
- `test/fixtures/mols.mjs`: hand-written valid fixture molecules (full schema incl. `clue`, `groups`): `water`, `ethanol`, `aceticAcid`, `benzene`, `ethene`, `methane`, `co2` (linear, x = 0, 1, 2 with bond length 1), `hcl`, `phosphoricAcid` (P center, four O at 90° steps), `nitromethane`. Coordinates: bond length 1, y down; ethanol = C(0,0) C(0.866,0.5) O(1.732,0); acetic acid = C(0,0) C(0.866,0.5) O(0.866,1.5)(=O) O(1.732,0); benzene = regular hexagon radius 1 with alternating bond orders. (Later tasks import this file.)
- `tools/validate-molecules.mjs`: replace the stub: load Chem, validate every molecule in `Chem.data.molecules` (+ unique id check, `note` rule), print one line per failure and a summary, exit 1 on any failure. Also check every `Chem.data.groups[*].example` exists in the library **if the library is non-empty**; and every `groups[*].term` exists in `Chem.data.terms`.
- Tests `test/mol.test.mjs`: `implicitH`/`formula` on fixtures (water H2O, ethanol C2H6O, acetic acid C2H4O2, benzene C6H6, ethene C2H4), `rings(benzene)` = one ring of 6, `implicitH`/`formula` also on extra fixtures: `methane` (1 atom, CH4), `co2` (O=C=O, CO2), `hcl` (Cl, ClH), `phosphoricAcid` (H3O4P, formulaDisplay `H3PO4`), `nitromethane` (CH3N(=O)=O → CH3NO2); `counts`, `formulaHtml('H3PO4')` → `H<sub>3</sub>PO<sub>4</sub>`; `validate` passes fixtures and fails on: wrong formula, over-valent carbon (5 bonds), bond length 2.0, disconnected graph, duplicate bond, missing clue, unknown group id, `controlled` without `note`.
- `test/groups.test.mjs`: 12 ids present, both-language texts non-empty, `term` ids exist in `Chem.data.terms`.

## Acceptance
- `npm run check` green (validate script passes on empty library).
- `Chem.mol.formula` returns Hill order (C first, H second, others alphabetical; if no carbon: alphabetical e.g. `H3N`, `H2O`).

## Out of scope
Drawing (T04), real molecule data (T06–T08).
