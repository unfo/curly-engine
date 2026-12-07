# T19 — Molecules batch D (formula-puzzle set)

**Needs:** T05 (and T06 done so ids don't clash). **Read:** `spec/02-data-schemas.md` (§Molecule, §Validation, §Batch D).

## Do
1. `tools/roster/d.json`: methanol, octane, carbon_dioxide, hydrogen_chloride, phosphoric_acid, tnt per spec 02 §Batch D, including `formulaDisplay`. Names EN/FI as roster; `clue` EN+FI (blunt, structural, ID features), e.g.:
   - methanol: "One carbon with an OH. 'meth-' = 1 C, '-ol' = alcohol."
   - octane: "Zigzag chain of eight carbons, only single bonds, all other bonds are H."
   - carbon_dioxide: "Carbon in the middle, double bond to an oxygen on each side. Linear."
   - hydrogen_chloride: "Two atoms only: H and Cl, one single bond."
   - phosphoric_acid: "Phosphorus in the middle: one P=O and three P–OH."
   - tnt: "Benzene ring with one methyl and three nitro groups (–NO2: N with two O)." (explosive: no other info)
   Categories per spec 02; difficulty: hcl 1, co2 1, methanol 1, octane 2, phosphoric_acid 2, tnt 3. Skeletal/explicit hints not needed.
2. `python3 tools/smiles2mol.py tools/roster/d.json src/data/molecules-d.js` (nitro charge→neutral conversion is in the tool; if missing, add it there with a test).
3. `test/molecules-d.test.mjs`: ids present; validate; `Chem.mol.counts` equals: methanol {C:1,H:4,O:1}, octane {C:8,H:18}, carbon_dioxide {C:1,O:2}, hydrogen_chloride {H:1,Cl:1}, phosphoric_acid {H:3,O:4,P:1}, tnt {C:7,H:5,N:3,O:6}; groups: methanol {alcohol}, octane {}, co2 {}, hcl {}, phosphoric_acid {} (the P–OH is not a listed group), tnt {aromatic}. Rendering: `Chem.draw.svg` skeletal + explicit + ball don't throw for all 6.
4. Also verify batch A `formulaDisplay` values were applied (T06 1b) — test that `Chem.mol.formulaDisplay(byId('acetic_acid')) === 'CH3COOH'`.
5. `npm run check`.

## Acceptance
`npm run check` green; 6 molecules added (drop and log any that fail validation after 3 layout attempts).

## Out of scope
UI, quiz.
