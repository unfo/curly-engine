# 02 Data schemas

## Molecule
```js
{
  id: 'aspirin',                         // unique, [a-z0-9_]
  category: ['medicine'],                // any of: basic, solvent, everyday, food, medicine, controlled
  difficulty: 2,                         // 1 easy, 2 medium, 3 hard (quiz pool)
  name:  { en:'Aspirin', fi:'Aspiriini' },                       // common name
  iupac: { en:'2-acetyloxybenzoic acid', fi:'2-asetyylioksibentsoehappo' }, // optional
  formula: 'C9H8O4',                     // Hill order (C, H, then alphabetical)
  formulaDisplay?: 'H3PO4',              // optional conventional writing shown in formula quizzes/UI (e.g. H3PO4, CH3OH, CO2, HCl). Must contain the same element counts as `formula`. Default: `formula`.
  smiles: 'CC(=O)Oc1ccccc1C(=O)O',       // reference only; not used at runtime
  atoms: [ { i:0, el:'C', x:0.00, y:0.00 }, ... ],   // heavy atoms only; el in C,N,O,S,P,Cl; y grows DOWN (SVG); single-atom molecules (methane, water, HCl) have one atom and no bonds
  bonds: [ { a:0, b:1, o:1 }, ... ],     // o: 1|2|3. Aromatic rings are stored Kekulé (alternating 1/2)
  groups: [ { id:'ester', atoms:[1,2,3] }, ... ],  // see group ids below; atoms = atom indices `i`
  ring_ids?: [ [4,5,6,7,8,9] ],          // optional: list of ring atom-index lists (used for double-bond offset). Renderer can also compute rings itself.
  clue:  { en:'Benzene ring carrying an ester and a carboxylic acid next to each other.',
           fi:'Bentseenirengas, jossa vierekkäin esteri ja karboksyylihappo.' },
  note?: { en:'…', fi:'…' },             // required for category 'controlled'
  wiki?: { en:'Aspirin', fi:'Aspiriini' } // only if known-good; else omit (fallback search link is used)
}
```
- Atom index `i` equals array position. Coordinates in bond-length units (1.0 ≈ one C–C bond), y down.
- Hydrogens are NOT stored. Implicit H = (smallest allowed valence ≥ Σ bond orders) − Σ bond orders. Allowed valences: C [4], N [3,5], O [2], S [2,4,6], P [3,5], Cl [1]. (N with valence 5 = nitro written neutral `N(=O)=O`; P valence 5 = phosphate.) Molecules are neutral; no charges, no radicals. Bond-sum above max valence = invalid.
- Stored in data files as `Chem.data.molecules.push(...)` (one batch file per task).

## Group definitions (`src/data/groups.js`, written in T03)
```js
Chem.data.groups = {
  alcohol: { term:'alcohol', suffix:{en:'-ol', fi:'-oli'}, color:'--g-alcohol', acidBase:'neutral', look:{en:'…',fi:'…'}, example:'ethanol' },
  ...
}
```
Group ids (fixed): `alcohol, phenol, ether, aldehyde, ketone, carboxylic_acid, ester, amine, amide, alkene, alkyne, aromatic`.
`term` is an id into `Chem.data.terms`. `suffix` shown in name-reading lessons (ether/aromatic/phenol: `{en:'—', fi:'—'}` with a `prefix` field instead, e.g. ether `alkoxy-`/`alkoksi-`). `acidBase`: `acidic | basic | neutral`. `example`: molecule id from the library (must exist). `look`: how to spot it visually, ≤ 100 chars per language.
Group atom sets annotated in molecule data: 
- alcohol: the C and O of C–OH (sp3 C). phenol: aromatic C and O of OH. ether: the O and its two C. aldehyde: CH=O (C and O). ketone: C=O carbon and O. carboxylic_acid: C, =O, OH. ester: C, =O, O (ring-O-alkyl; NOT the alkyl carbon). amine: the N (non-amide) and attached C's are not included—N only. amide: C, =O, N. alkene: the two C=C carbons. alkyne: two carbons. aromatic: the 6 carbons of a benzene ring only (heteroaromatic rings such as pyridine/purine are NOT annotated; mention them in `clue` text).
- Overlap allowed (an atom can sit in several groups).
- Precedence for single-label contexts (e.g. "main group" in quiz): carboxylic_acid > ester > amide > aldehyde > ketone > alcohol > phenol > amine > ether > alkene > alkyne > aromatic.

## Term (see 01-architecture) 
`Chem.data.terms[id] = { en, fi, wikiEn?, wikiFi?, def?:{en,fi} }`. Seed list in `spec/08-glossary.md`. `def` ≤ 140 chars, plain, blunt.

## UI string
`Chem.data.ui[key] = { en, fi }`. No HTML inside except `{{t:id}}` tokens and `**bold**`.

## Validation rules (`Chem.mol.validate(mol)` → `{ok, errors[]}`; run by `tools/validate-molecules.mjs` over every molecule)
1. Required fields present; `id` unique across library; `name.en/fi` non-empty; `clue.en/fi` non-empty; `note` present iff category includes `controlled`.
2. Atom elements ∈ {C,N,O,S,P,Cl}; `atoms[k].i === k`.
3. Bonds reference valid atoms; no duplicates; `o` ∈ {1,2,3}; graph connected (a single atom with no bonds is connected). `formulaDisplay`, if present, has the same element counts as `formula`.
4. Implicit H ≥ 0 for every atom (no over-valence).
5. Computed formula (Hill order) equals `formula`.
6. Bond lengths in [0.85, 1.20] for ≥ 95% of bonds and all in [0.70, 1.35]; min distance between non-bonded atoms ≥ 0.60 (polycyclic natural-product drawings may be tight; do not loosen thresholds, re-layout instead).
7. Every group atom index exists; group ids ∈ fixed list; every `controlled` and `medicine` molecule has ≥ 1 group.
8. Every molecule has `category` non-empty with only allowed values.

## Molecule roster (target; formulas are authoritative, SMILES reference-only and may contain typos — formula wins; if SMILES and formula disagree, fix SMILES using the formula + PubChem/Wikipedia knowledge)
Batch A — basic/simple (T06):
| id | EN / FI | formula | SMILES |
|---|---|---|---|
| water | water / vesi | H2O | O |
| ammonia | ammonia / ammoniakki | H3N | N |
| methane | methane / metaani | CH4 | C |
| ethane | ethane / etaani | C2H6 | CC |
| propane | propane / propaani | C3H8 | CCC |
| butane | butane / butaani | C4H10 | CCCC |
| isobutane | isobutane (2-methylpropane) / isobutaani | C4H10 | CC(C)C |
| hexane | hexane / heksaani | C6H14 | CCCCCC |
| cyclohexane | cyclohexane / sykloheksaani | C6H12 | C1CCCCC1 |
| ethene | ethene (ethylene) / eteeni (eteeni) | C2H4 | C=C |
| ethyne | ethyne (acetylene) / etyyni (asetyleeni) | C2H2 | C#C |
| benzene | benzene / bentseeni | C6H6 | c1ccccc1 |
| ethanol | ethanol / etanoli | C2H6O | CCO |
| dimethyl_ether | dimethyl ether / dimetyylieetteri | C2H6O | COC |
| diethyl_ether | diethyl ether / dietyylieetteri | C4H10O | CCOCC |
| acetaldehyde | acetaldehyde (ethanal) / asetaldehydi (etanaali) | C2H4O | CC=O |
| acetone | acetone (propanone) / asetoni (propanoni) | C3H6O | CC(C)=O |
| acetic_acid | acetic acid (ethanoic acid) / etikkahappo (etaanihappo) | C2H4O2 | CC(=O)O |
| ethyl_acetate | ethyl acetate (ethyl ethanoate) / etyyliasetaatti (etyylietanoaatti) | C4H8O2 | CCOC(C)=O |
| methylamine | methylamine / metyyliamiini | CH5N | CN |
| acetamide | acetamide (ethanamide) / asetamidi (etaaniamidi) | C2H5NO | CC(N)=O |
Batch B — everyday + medicines (T07):
| id | EN / FI | formula | SMILES |
|---|---|---|---|
| aspirin | aspirin / aspiriini | C9H8O4 | CC(=O)Oc1ccccc1C(=O)O |
| paracetamol | paracetamol / parasetamoli | C8H9NO2 | CC(=O)Nc1ccc(O)cc1 |
| ibuprofen | ibuprofen / ibuprofeeni | C13H18O2 | CC(C)Cc1ccc(cc1)C(C)C(=O)O |
| caffeine | caffeine / kofeiini | C8H10N4O2 | Cn1cnc2c1c(=O)n(C)c(=O)n2C |
| nicotine | nicotine / nikotiini | C10H14N2 | CN1CCCC1c1cccnc1 |
| vanillin | vanillin / vanilliini | C8H8O3 | COc1cc(C=O)ccc1O |
| glucose | glucose (pyranose form) / glukoosi (pyranoosimuoto) | C6H12O6 | OCC1OC(O)C(O)C(O)C1O |
| citric_acid | citric acid / sitruunahappo | C6H8O7 | OC(=O)CC(O)(CC(=O)O)C(=O)O |
| menthol | menthol / mentoli | C10H20O | CC(C)C1CCC(C)CC1O |
| phenol | phenol / fenoli | C6H6O | Oc1ccccc1 |
Batch C — controlled / complex (T08) — neutral note required:
| id | EN / FI | formula | SMILES |
|---|---|---|---|
| amphetamine | amphetamine / amfetamiini | C9H13N | CC(N)Cc1ccccc1 |
| morphine | morphine / morfiini | C17H19NO3 | CN1CCC23C4C1CC5=C2C(=C(C=C5)O)OC3C(C=C4)O |
| thc | THC (Δ9-tetrahydrocannabinol) / THC (Δ9-tetrahydrokannabinoli) | C21H30O2 | CCCCCC1=CC(=C2C3C=C(CCC3C(OC2=C1)(C)C)C)O |
| cocaine | cocaine / kokaiini | C17H21NO4 | CN1C2CCC1C(C(C2)OC(=O)c1ccccc1)C(=O)OC |
Batch D — formula-puzzle set (T19) — adds small/inorganic molecules and a nitro compound; `formulaDisplay` required for all:
| id | EN / FI | formula (Hill) | formulaDisplay | SMILES | category |
|---|---|---|---|---|---|
| methanol | methanol / metanoli | CH4O | CH3OH | CO | everyday |
| octane | octane / oktaani | C8H18 | C8H18 | CCCCCCCC | everyday |
| carbon_dioxide | carbon dioxide / hiilidioksidi | CO2 | CO2 | O=C=O | basic |
| hydrogen_chloride | hydrogen chloride / vetykloridi | ClH | HCl | Cl | basic |
| phosphoric_acid | phosphoric acid / fosforihappo | H3O4P | H3PO4 | OP(O)(O)=O | everyday |
| tnt | TNT (trinitrotoluene) / TNT (trinitrotolueeni) | C7H5N3O6 | C7H5N3O6 | `Cc1c(cc(cc1[N+](=O)[O-])[N+](=O)[O-])[N+](=O)[O-]` (charged nitro in the roster; the tool converts it to neutral `N(=O)=O`) | everyday |
For TNT, `groups`: aromatic only (nitro is not a group id; mention "three –NO2 groups" in `clue`). TNT is an explosive: structure/name/formula/clue only, nothing about use or preparation.
Batch E — extra covalent molecules (T21), `formulaDisplay` required:
| id | EN / FI | formula (Hill) | formulaDisplay | SMILES | category |
|---|---|---|---|---|---|
| chloroform | chloroform / kloroformi | CHCl3 | CHCl3 | ClC(Cl)Cl | solvent |
| dichloromethane | dichloromethane (methylene chloride) / dikloorimetaani | CH2Cl2 | CH2Cl2 | ClCCl | solvent |
| carbon_tetrachloride | carbon tetrachloride / hiilitetrakloridi | CCl4 | CCl4 | ClC(Cl)(Cl)Cl | solvent |
| hydrogen_peroxide | hydrogen peroxide / vetyperoksidi | H2O2 | H2O2 | OO | everyday |
| hydrogen_sulfide | hydrogen sulfide / rikkivety | H2S | H2S | S | basic |
| hydrogen_cyanide | hydrogen cyanide / syaanivety | CHN | HCN | C#N | basic |
| formic_acid | formic acid (methanoic acid) / muurahaishappo (metaanihappo) | CH2O2 | HCOOH | OC=O | everyday |
| sulfuric_acid | sulfuric acid / rikkihappo | H2O4S | H2SO4 | OS(O)(=O)=O | everyday |
| naphthalene | naphthalene / naftaleeni | C10H8 | C10H8 | c1ccc2ccccc2c1 | everyday |
Groups: formic_acid {carboxylic_acid}; naphthalene {} (two fused benzene rings; the single-ring `aromatic` pattern does not apply to it — leave empty and say so in `clue`); the rest {}. Skipped on purpose (need charges): CO, N2O, ozone.

## Salt/mineral deck (no structure) — `Chem.data.saltDeck` (T22)
```js
{ id:'table_salt', name:{en:'Table salt', fi:'Ruokasuola'}, chem:{en:'sodium chloride', fi:'natriumkloridi'},
  formula:'NaCl', formulaDisplay:'NaCl',
  ions:[ {sym:'Na', charge:'+', n:1}, {sym:'Cl', charge:'-', n:1} ],   // omit `ions` and set `network:true` for SiO2
  clue:{en:'One Na+ for every Cl-. Ions in a crystal, no separate molecules.', fi:'…'} }
```
Entries (formulas authoritative; FI names best effort, flag `// FI?`): table_salt NaCl; baking_soda NaHCO3 (Na+, HCO3-); caustic_soda NaOH (Na+, OH-); gypsum CaSO4 (Ca2+, SO4 2-; clue notes real gypsum holds water); saltpeter KNO3 (K+, NO3-); milk_of_magnesia Mg(OH)2 (Mg2+, 2×OH-); copper_sulfate CuSO4 (Cu2+, SO4 2-); fools_gold FeS2 (Fe2+, S2 2-); alum KAl(SO4)2 (K+, Al3+, 2×SO4 2-); quartz SiO2 (`network:true`, no ions). Charges are shown as text only (`Na⁺`), never drawn in structures.

Also set `formulaDisplay` on existing molecules where the conventional writing differs from Hill: acetic_acid `CH3COOH`, ethanol `C2H5OH`, water `H2O`, ammonia `NH3`, methane `CH4`, methylamine `CH3NH2`, ethyl_acetate `CH3COOC2H5`, acetone `(CH3)2CO`, others default.
Stereochemistry is omitted everywhere (note it once in Basics: "3D shape/stereochemistry not shown").
If a molecule cannot pass validation after reasonable effort (3 layout attempts), drop it, log in `STATUS.md`, continue.
