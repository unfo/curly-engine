# T07 — Molecules batch B (everyday + medicines)

**Needs:** T05. **Read:** `spec/02-data-schemas.md` (§Molecule, §Validation, §Batch B roster).

## Do
1. `tools/roster/b.json`: the 10 Batch B molecules from spec 02. Names/formulas/SMILES per roster; add `iupac` where sensible (aspirin `2-acetyloxybenzoic acid` / `2-asetyylioksibentsoehappo`; paracetamol `N-(4-hydroxyphenyl)acetamide` / `N-(4-hydroksifenyyli)asetamidi`; ibuprofen `2-[4-(2-methylpropyl)phenyl]propanoic acid` / `2-[4-(2-metyylipropyyli)fenyyli]propaanihappo`; caffeine `1,3,7-trimethylpurine-2,6-dione` / `1,3,7-trimetyylipuriini-2,6-dioni`; vanillin `4-hydroxy-3-methoxybenzaldehyde` / `4-hydroksi-3-metoksibentsaldehydi`; menthol/glucose/citric acid/nicotine/phenol: only if you are certain, else omit `iupac`).
   - Categories: aspirin, paracetamol, ibuprofen, caffeine(`["medicine","food"]`), nicotine(`["everyday"]`), vanillin(`["food"]`), glucose(`["food"]`), citric_acid(`["food"]`), menthol(`["everyday"]`), phenol(`["basic"]`). Difficulty: aspirin 2, paracetamol 2, ibuprofen 3, caffeine 3, nicotine 3, vanillin 2, glucose 3, citric_acid 2, menthol 2, phenol 1.
   - `clue` EN+FI, one or two blunt sentences naming the ID features, e.g. aspirin: "Benzene ring with an ester and a carboxylic acid on neighbouring carbons."; caffeine: "Two fused rings (purine) with three N–CH3 and two C=O; no OH."; nicotine: "Pyridine ring joined to a pyrrolidine ring that holds an N–CH3."; glucose: "Six-membered ring with one O in the ring and OH on every other carbon."; paracetamol: "Benzene ring: OH on one end, amide (N–C=O) on the opposite end."; ibuprofen: "Benzene ring, isobutyl on one side, a propanoic-acid piece on the other.". Mention heteroaromatic rings in text since they are not annotated as groups.
2. Generate: `python3 tools/smiles2mol.py tools/roster/b.json src/data/molecules-b.js`.
3. `test/molecules-b.test.mjs`: ids present; validate; group id sets ⊇ expected:
   aspirin {aromatic, ester, carboxylic_acid}; paracetamol {aromatic, amide, phenol}; ibuprofen {aromatic, carboxylic_acid}; caffeine {amide}; nicotine {amine}; vanillin {aromatic, aldehyde, ether, phenol}; glucose {alcohol, ether} (alcohol count ≥ 4); citric_acid {carboxylic_acid, alcohol} (carboxylic_acid count = 3); menthol {alcohol}; phenol {aromatic, phenol}.
4. `npm run check`.
5. Visual sanity on aspirin, caffeine, glucose (fused rings must not overlap). If a layout fails validation after 3 attempts, drop that molecule, log in `STATUS.md`.

## Acceptance
`npm run check` green; ≥ 8 of 10 molecules present.

## Out of scope
Batch A/C, UI.
