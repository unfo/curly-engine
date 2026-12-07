# T08 — Molecules batch C (controlled / complex)

**Needs:** T05. **Read:** `spec/00-overview.md` (§Substance content rule), `spec/02-data-schemas.md` (§Molecule, §Validation, §Batch C roster).

## Content rule (strict)
Structure literacy only: name, formula, functional-group reading, ring features, one neutral class word. NO synthesis/precursors, dosage, acquisition, effects descriptions, legal advice. Every entry has `category:["controlled"]` and `note` = the exact neutral line from `Chem.data.ui['common.controlled_note']` text (EN/FI) — copy the text, don't paraphrase.

## Do
1. `tools/roster/c.json`: amphetamine, morphine, thc, cocaine per spec 02. Names per roster; `iupac` only if certain (amphetamine `1-phenylpropan-2-amine` / `1-fenyylipropan-2-amiini`); difficulty 2, 3, 3, 3.
   `clue` EN+FI (blunt, structural only), e.g.:
   - amphetamine: "Benzene ring, two-carbon link, then an amine (NH2) on the second carbon."
   - morphine: "Five fused rings with a phenol OH, an alcohol OH, an ether bridge and a tertiary N–CH3 amine." (class word allowed: "opioid" — add in clue as "Opioid structure:" prefix is NOT needed; keep it purely structural)
   - thc: "Benzene ring with a phenol OH and a five-carbon chain, fused to a ring system through an ether O."
   - cocaine: "Tropane bicycle (N–CH3 bridge) carrying two esters: a methyl ester and a benzoate."
2. `python3 tools/smiles2mol.py tools/roster/c.json src/data/molecules-c.js`.
3. `test/molecules-c.test.mjs`: present; validate; `note` non-empty both languages and equal to the UI string `common.controlled_note`; group sets ⊇ expected:
   amphetamine {aromatic, amine}; morphine {aromatic, phenol, alcohol, ether, alkene, amine}; thc {aromatic, phenol, ether, alkene}; cocaine {aromatic, ester (count 2), amine}. Also grep test: none of these data/clue strings contain the words `synthes`, `dose`, `dosage`, `buy`, `high`, `recreational`, `illegal` (case-insens).
4. Layout care: polycyclics (morphine, THC, cocaine) are the hardest. If RDKit layouts fail validation after 3 attempts, hand-author coordinates (roster `atoms/bonds`) with ring templates; if still failing, drop the molecule and log it in `STATUS.md`.
5. `npm run check`.

## Acceptance
`npm run check` green; ≥ 3 of 4 present.

## Out of scope
Batch A/B, UI.
