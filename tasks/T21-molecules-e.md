# T21 — Molecules batch E (extra covalent molecules)

**Needs:** T05, T19. **Read:** `spec/02-data-schemas.md` (§Molecule, §Validation, §Batch E).

## Do
1. `tools/roster/e.json`: the 9 Batch E molecules from spec 02 with `formulaDisplay`, names EN/FI, categories, difficulty (1 for hydrogen_sulfide, hydrogen_peroxide, hydrogen_cyanide, formic_acid, chloroform, dichloromethane, carbon_tetrachloride; 2 for sulfuric_acid, naphthalene), `clue` EN+FI (blunt, structural; e.g. chloroform: "One carbon, one H, three Cl."; hydrogen_peroxide: "Water with an extra O: H–O–O–H."; naphthalene: "Two benzene rings sharing one side."). Keep clues neutral; nothing about use or effects.
2. `python3 tools/smiles2mol.py tools/roster/e.json src/data/molecules-e.js`.
3. `test/molecules-e.test.mjs`: ids present; validate; `Chem.mol.counts` — chloroform {C:1,H:1,Cl:3}, dichloromethane {C:1,H:2,Cl:2}, carbon_tetrachloride {C:1,Cl:4}, hydrogen_peroxide {H:2,O:2}, hydrogen_sulfide {H:2,S:1}, hydrogen_cyanide {C:1,H:1,N:1}, formic_acid {C:1,H:2,O:2}, sulfuric_acid {H:2,O:4,S:1}, naphthalene {C:10,H:8}; groups: formic_acid {carboxylic_acid}, others {}. Draw skeletal/explicit/ball without throwing.
4. `npm run check`. Drop and log any molecule failing validation after 3 attempts.

## Out of scope
CO, N2O, ozone (need charges). UI.
