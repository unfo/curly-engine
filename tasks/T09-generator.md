# T09 — Generator (spec → molecule geometry)

**Needs:** T03. **Read:** `spec/02-data-schemas.md` (§Molecule, §Validation), `spec/04-naming.md` (§Spec object, §Validity, §Chem.gen.build).

## Create
- `src/js/12-gen.js`: `Chem.gen.validate(spec)`, `Chem.gen.normalize(spec)` (clamps/auto-corrects an invalid spec to the nearest valid one: reset incompatible fields, clamp n, clamp positions into the valid range; returns `{spec, changed:[fieldNames]}`), `Chem.gen.build(spec)` → `{mol, atomRoles}`, `Chem.gen.allSpecs()` → iterator/array of every valid spec (used by tests and quiz). Geometry rules exactly as spec 04. Molecule `id` = `gen:` + stable key from spec (e.g. `gen:chain-4-ane-alcohol-2`). `mol.name` is filled by `Chem.naming` if present (T10) — use a lazy lookup (`Chem.naming && Chem.naming.name(spec)`), else `{en:'',fi:''}`; `mol.clue` empty `{en:'',fi:''}` allowed for generated molecules (validator must accept empty clue **for ids starting with `gen:`** — update `Chem.mol.validate` accordingly with a one-line change and a test).
  - Groups annotation per spec 02 atom-set rules; ester group atoms = carbonyl C, =O, ester O.
  - `formula` computed via `Chem.mol.formula`.
- `test/gen.test.mjs`:
  - `allSpecs()` count > 300; every spec: `validate` ok, `build` ok, `Chem.mol.validate(mol)` ok (geometry rules!), connected, formula as expected for a table of known cases: methane CH4, ethane C2H6, propan-1-ol C3H8O, butan-2-one C4H8O, ethanoic acid C2H4O2, ethanal C2H4O, ethyl ethanoate C4H8O2, methyl propanoate C4H8O2, cyclohexene C6H10, cyclohexanol C6H12O, propan-1-amine C3H9N, but-1-yne C4H6, ethyne C2H2.
  - invalid specs return error keys: ene+alcohol, ketone n=2, ring+aldehyde, ring+ester, n=11, ring n=2, ketone pos too high, ester alkyl 7.
  - `normalize` fixes each of the above to a valid spec.
  - atomRoles: for butan-2-ol, `group` = [O], `stem` = 4 carbons, `unsat` empty; for but-1-ene `unsat` = 2 carbons; for ethyl ethanoate `alkyl` = 2 carbons, `stem` = 2 carbons, group includes carbonyl C, =O, O.
  - No overlapping atoms (min non-bonded distance ≥ 0.6) for the largest cases: decane, decanoic acid, decyl-length ester combos (n=10, alkyl 6), cyclooctane.
- Add error-key UI strings in `src/data/ui-gen.js` (`err.ene_with_group`, `err.ketone_n`, `err.ketone_pos`, `err.alcohol_pos`, `err.ene_pos`, `err.ring_group`, `err.ring_size`, `err.chain_len`, `err.ester_alkyl`), blunt EN+FI one-liners.

## Acceptance
`npm run check` green. The 'draw' of every generated molecule is readable: run `Chem.draw.svg` over all specs in a test and assert it doesn't throw (renderer from T04 is available).

## Out of scope
Naming (T10), UI (T12/T17), branching.
