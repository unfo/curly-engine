# 04 Generator + naming (`Chem.gen` in `src/js/12-gen.js`, `Chem.naming` in `src/js/13-naming.js`)

Pure logic, no DOM. Powers Sandbox, Naming tab examples, and quiz questions.

## Spec object
```js
{ family:'chain'|'ring', n:3,            // chain n=1..10, ring n=3..8
  unsat:'ane'|'ene'|'yne',               // ring: 'ane'|'ene' only
  unsatPos:1,                            // chain ene/yne locant (1-based); ignored if n<=3 or ring
  group:null | 'alcohol'|'aldehyde'|'ketone'|'carboxylic_acid'|'amine'|'ester',
  groupPos:1,                            // chain locant for alcohol/ketone/amine; ignored otherwise
  esterAlkylN:1 }                        // ester only: alkyl (O-side) carbons 1..6; `n` = acid-side carbons incl. C=O (1..10)
```
## Validity (`Chem.gen.validate(spec)` → `{ok, errors:[key…]}`)
- group != null ⇒ unsat must be `'ane'` (no ene/yne together with a group).
- chain: n 1..10. ring: n 3..8, allowed groups: null, alcohol, ketone, amine only.
- aldehyde / carboxylic_acid / ester: chain only (group is at chain end, position 1 implied).
- ketone: chain n ≥ 3, 2 ≤ groupPos ≤ (n+1)/2 (lowest-locant form).
- alcohol / amine on chain: n ≥ 1 (n=1: methanol; n≥3 has locant), 1 ≤ groupPos ≤ ceil(n/2) (lowest-locant form).
- ene: chain n ≥ 2, 1 ≤ unsatPos ≤ floor(n/2) (lowest-locant form; i.e. for n=4: 1 or 2; n=5: 1 or 2; n=6: 1..3). yne: same, n ≥ 2.
- ester: n 1..10, esterAlkylN 1..6.
- Return error keys (e.g. `'err.ketone_n'`) that are also UI string keys (EN/FI texts: short, blunt). 

## `Chem.gen.build(spec)` → `{ mol, atomRoles }`
- `mol`: standard molecule object (id `gen`, empty clue, name from `naming`), with `groups` annotated (alcohol/aldehyde/ketone/carboxylic_acid/ester/amine/alkene/alkyne as in 02-data-schemas) and `formula` computed.
- `atomRoles`: `{ stem:[atom i…], alkyl:[…], group:[…], unsat:[…] }` for part→atom highlighting. `stem` = main chain/ring carbons (for ester: acid-side carbons), `alkyl` = ester O-side alkyl carbons, `group` = atoms of the functional group (e.g. O of OH, C+O of carbonyl), `unsat` = the two carbons of the C=C / C≡C.
- Geometry:
  - Chain: zigzag, bond length 1, bond angle 120°: carbon k at x = k·cos30°, y = (k odd ? +0.5 : 0) (y down). Chain drawn left→right, carbon 1 at left. 
  - Ring: regular polygon, circumradius = 1/(2·sin(π/n)), first atom at top; double bond (ene) between atoms 0–1.
  - Substituents (OH, NH2, =O): placed on the outward bisector (opposite to the vector sum of the unit vectors to existing neighbours); for terminal carbons (one neighbour) place at 120° from the chain bond, on the side that points away from the zigzag turn (up for even-index carbons… pick whichever keeps the drawing readable and non-overlapping). Carboxylic acid: terminal C with `=O` and `OH` at ±60° around the outward direction (i.e. 120° apart). Aldehyde: terminal C with `=O`.
  - Ketone `=O` on carbon p: on bisector outward.
  - Ester: build one zigzag path: acid chain carbons (n) then O then alkyl carbons (m) all in the same zigzag; add `=O` on carbon n (the carbonyl carbon) via bisector rule. Methyl formate (n=1) is the shortest case: path = C, O, then alkyl.
  - Must pass `Chem.mol.validate` geometry rules (bond length 1.0 exactly, no overlap) for all valid specs. Test: iterate **all** valid specs and validate.
- Numbering is always from the end giving the lowest locant; the generator draws position `groupPos` counted from the left end.

## `Chem.naming.name(spec)` → 
```js
{ ok, errors,
  en:{ full:'butan-2-ol', parts:[ {text:'but', kind:'stem', n:4}, {text:'an', kind:'saturation'}, {text:'-2-', kind:'locant'}, {text:'ol', kind:'group', group:'alcohol'} ] },
  fi:{ full:'butan-2-oli', parts:[…] },
  trivial:{ en:'acetone', fi:'asetoni' } | null,     // only for the set in the trivial table below
  explain:(part)=>({en,fi}) }                          // short meaning of a part, e.g. but = 4 carbons
```
`kind` ∈ `ring` (cyclo/syklo), `stem`, `saturation` (an/en/yn…), `locant`, `group`, `alkyl` (ester alkyl part), `connector` (space, hyphen, `-o-`). Concatenating `parts[].text` must equal `full` (test). `explain` text keys come from `Chem.data.ui` (`naming.explain.stem` with `{n}` etc.) — add keys in `src/data/ui-naming.js`.

### English rules
Stems: `meth eth prop but pent hex hept oct non dec`.
- Alkane chain: `stem + 'ane'` (methane, ethane, propane, butane…).
- Alkene: `stem + 'ene'`, alkyne `stem + 'yne'`. Locant: for n ≤ 3 omitted (ethene, propene, propyne); for n ≥ 4 `stem + '-' + p + '-ene'` (`but-1-ene`, `pent-2-yne`; `hex-3-ene`).
- Ring: `cyclo` + stem + `ane|ene` (cyclohexane, cyclohexene; no locant). 
- Alcohol (chain): drop final `e`: `ethanol`, `propan-1-ol`, `butan-2-ol`; n ≤ 2 no locant (`methanol`, `ethanol`). Ring: `cyclohexanol`.
- Amine (chain): `stem + 'an' + '-p-amine'` → `propan-1-amine`, `butan-2-amine`; n=1 `methanamine`; n=2 `ethanamine` (no locant for n ≤ 2). Ring: `cyclohexanamine`.
- Aldehyde: `stem + 'anal'` → `methanal`, `ethanal`, `propanal`.
- Ketone (chain n ≥ 3): `stem + 'an-p-one'` → `butan-2-one`; n=3 locant omitted (`propanone`, i.e. 2 implied). n ≥ 5: locant required (`pentan-2-one`, `pentan-3-one`). Ring: `cyclohexanone`.
- Carboxylic acid: `stem + 'anoic acid'` → `methanoic acid`, `ethanoic acid`, `propanoic acid`. 
- Ester: `alkyl + ' ' + stem + 'anoate'` → `methyl ethanoate`, `ethyl propanoate`. Alkyl stems: `methyl ethyl propyl butyl pentyl hexyl`.
Parts for ester: alkyl(kind alkyl, text 'ethyl'), connector (' '), stem, group ('anoate').

### Finnish rules (best effort IUPAC-style Finnish; centralize in one table; mark uncertain forms with `// FI?` comment)
Stems (FI): `met et prop but pent heks hept okt non dek`.
- Alkane: stem + `aani`: metaani, etaani, propaani, butaani, pentaani, heksaani, heptaani, oktaani, nonaani, dekaani.
- Alkene: stem + `eeni` (eteeni, propeeni, buteeni…; with locant n ≥ 4: `but-1-eeni`). Alkyne: stem + `yyni` (etyyni, propyyni; `but-1-yyni`).
- Ring: `syklo` + stem + `aani|eeni`, plain concatenation: syklopropaani, syklobutaani, syklopentaani, sykloheksaani, sykloheptaani, syklohekseeni (cyclohexene), and `syklo-oktaani` (insert a hyphen when the stem starts with a vowel: `okt`, i.e. `syklo-` + `oktaani`; same for `syklo-nonaani`-type cases if ever needed).
- Alcohol: stem + `an-p-oli` (chain; n ≤ 2 no locant): metanoli, etanoli, propan-1-oli, butan-2-oli; ring: sykloheksanoli.
- Amine: stem + `an-p-amiini` (n ≤ 2 no locant): `metanamiini`, `etanamiini`, `propan-1-amiini`, `butan-2-amiini`; ring: `sykloheksanamiini`.
- Aldehyde: stem + `anaali`: metanaali, etanaali, propanaali.
- Ketone: stem + `an-p-oni`: `propanoni` (n=3), `butan-2-oni`, `pentan-2-oni`; ring: sykloheksanoni.
- Carboxylic acid: stem + `aanihappo`: metaanihappo, etaanihappo, propaanihappo, butaanihappo.
- Ester: alkyl (FI: `metyyli etyyli propyyli butyyli pentyyli heksyyli`) + stem + `anoaatti` → `metyylietanoaatti`, `etyylipropanoaatti` (no space in Finnish).

## Test table (literal expectations — copy into `test/naming.test.mjs`)
Use these exact strings (EN / FI):
| spec | EN | FI |
|---|---|---|
| chain n=1 ane | methane | metaani |
| chain n=2 ane | ethane | etaani |
| chain n=3 ane | propane | propaani |
| chain n=6 ane | hexane | heksaani |
| chain n=10 ane | decane | dekaani |
| chain n=2 ene | ethene | eteeni |
| chain n=4 ene pos1 | but-1-ene | but-1-eeni |
| chain n=4 ene pos2 | but-2-ene | but-2-eeni |
| chain n=3 yne | propyne | propyyni |
| chain n=5 yne pos2 | pent-2-yne | pent-2-yyni |
| ring n=6 ane | cyclohexane | sykloheksaani |
| ring n=6 ene | cyclohexene | syklohekseeni |
| ring n=3 ane | cyclopropane | syklopropaani |
| ring n=8 ane | cyclooctane | syklo-oktaani |
| chain n=1 alcohol | methanol | metanoli |
| chain n=2 alcohol | ethanol | etanoli |
| chain n=3 alcohol pos1 | propan-1-ol | propan-1-oli |
| chain n=4 alcohol pos2 | butan-2-ol | butan-2-oli |
| ring n=6 alcohol | cyclohexanol | sykloheksanoli |
| chain n=3 amine pos1 | propan-1-amine | propan-1-amiini |
| chain n=2 amine | ethanamine | etanamiini |
| chain n=2 aldehyde | ethanal | etanaali |
| chain n=3 ketone | propanone | propanoni |
| chain n=4 ketone pos2 | butan-2-one | butan-2-oni |
| ring n=6 ketone | cyclohexanone | sykloheksanoni |
| chain n=2 acid | ethanoic acid | etaanihappo |
| chain n=4 acid | butanoic acid | butaanihappo |
| ester n=2, alkyl 2 | ethyl ethanoate | etyylietanoaatti |
| ester n=3, alkyl 1 | methyl propanoate | metyylipropanoaatti |

## Trivial names (shown as extra line, not part of `parts`)
| spec | EN | FI |
|---|---|---|
| chain n=2 ene | ethylene | – (FI same as systematic; omit FI) |
| chain n=2 yne | acetylene | asetyleeni |
| chain n=3 ketone | acetone | asetoni |
| chain n=2 acid | acetic acid | etikkahappo |
| chain n=1 acid | formic acid | muurahaishappo |
| chain n=2 aldehyde | acetaldehyde | asetaldehydi |
| chain n=1 aldehyde | formaldehyde | formaldehydi |
| ester n=2, alkyl 2 | ethyl acetate | etyyliasetaatti |
| ester n=2, alkyl 1 | methyl acetate | metyyliasetaatti |
