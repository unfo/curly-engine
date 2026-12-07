# T06 — Molecules batch A (basic/simple)

**Needs:** T05. **Read:** `spec/02-data-schemas.md` (§Molecule, §Validation, §Batch A roster).

## Do
1. Write `tools/roster/a.json`: one entry per Batch A molecule in spec 02 (21 molecules). Fill every field: names EN/FI exactly as the roster, `iupac` where it differs from the common name (e.g. acetone → `propanone`/`propanoni`; acetic acid → `ethanoic acid`/`etaanihappo`; ethyl acetate → `ethyl ethanoate`/`etyylietanoaatti`; omit where the common name already is the IUPAC name), `formula`, `smiles`, `category`, `difficulty`, `clue` (EN+FI).
   - Categories: water, ammonia, methane, ethane, propane, butane, isobutane, ethene, ethyne, benzene, methylamine, acetamide, acetaldehyde, dimethyl_ether → `["basic"]`; hexane, cyclohexane, diethyl_ether, ethyl_acetate → `["solvent"]`; acetone → `["solvent","everyday"]`; ethanol, acetic_acid → `["everyday"]`.
   - Difficulty: 1 for water…cyclohexane/ethene/ethyne/ethanol/benzene; 2 for the rest.
   - `clue` = one blunt sentence on how to recognise it in a drawing (e.g. ethanol: "Two-carbon zigzag with OH on the end."). Mention the key group and its name part (e.g. "ends in -ol: OH").
1b. Set `formulaDisplay` per spec 02 (§Batch D, last paragraph) for water, ammonia, methane, methylamine, ethanol, acetic_acid, ethyl_acetate, acetone.
2. Run `python3 tools/smiles2mol.py tools/roster/a.json src/data/molecules-a.js`. Fix roster/SMILES issues (formula wins over SMILES typos).
3. `test/molecules-a.test.mjs`: all 21 ids present; all validate; expected groups (atoms not checked, ids only, as sets):
   ethanol {alcohol}; dimethyl_ether {ether}; diethyl_ether {ether}; acetaldehyde {aldehyde}; acetone {ketone}; acetic_acid {carboxylic_acid}; ethyl_acetate {ester}; methylamine {amine}; acetamide {amide}; ethene {alkene}; ethyne {alkyne}; benzene {aromatic}; water, ammonia, alkanes, cyclohexane: {} (empty).
4. `npm run check` (validate script must pass).
5. Rendering sanity: use `tools/render-svg.mjs` for ethanol, ethyl_acetate, isobutane (and a PNG check if a rasteriser exists); if layouts look wrong (overlaps), adjust via roster hand-layout or re-run.

## Acceptance
`npm run check` green; 21 molecules in library; `Chem.data.groups[*].example` ids all resolve (validate script checks).

## Out of scope
Batch B/C molecules. UI.
