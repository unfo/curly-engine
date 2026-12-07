# 05 Tabs (content + behaviour)

General: each tab = one file `src/js/NN-tab-<id>.js` calling `Chem.app.registerTab`. Copy lives in `src/data/ui-<id>.js` as `{en,fi}` pairs (use `{{t:…}}` for key terms). Blunt, short. Details behind expanders (`<details>`). Every key term on first appearance in a section uses `{{t:id}}`. FI text must be real Finnish (not machine-ish); EN equivalents second.

## Basics (`30-tab-basics.js`, ui keys `basics.*`)
Sections as collapsible cards, first one open:
1. **Atoms & the four you need**: H, C, N, O (+S). Valence table: H 1, C 4, N 3, O 2 ("bonds each atom wants"). One line: why this matters for reading drawings (carbon always has 4 bonds; missing ones = H).
2. **{{covalent bond}}**: atoms share an electron pair. Mini SVG: H–H and methane with shared pairs (hand-written inline SVG, simple). Line: "organic chemistry = covalent bonds".
3. **{{ionic bond}}**: transfer of electron; Na⁺ Cl⁻ mini SVG; line: salts. 
4. **Single / double / triple bond**: three small structures (ethane, ethene, ethyne) via `Chem.gen.build`; line on bond count → fewer H. Link terms.
5. **Acids & bases**: acid gives H⁺, base takes H⁺ (blunt). pH strip 0–14 as an inline SVG gradient with 5 labelled examples (lemon juice ~2, vinegar ~3, water 7, baking soda ~8–9, ammonia solution ~11) — values approximate, label "approx." Where in structures: {{carboxylic acid}} = acid, {{amine}} = base (show acetic acid and methylamine drawn, highlight group). Neutralization one line.
6. **Reading a drawing**: interactive: pick molecule from small select (ethanol, acetic acid, benzene, aspirin) → shows skeletal; checkbox "show all atoms" toggles explicit mode. Three rules in 3 lines: corners/ends = C; H on C hidden; labels = non-C atoms. Also molecular vs structural vs skeletal formula (3 columns for ethanol: `C2H6O`, `CH3–CH2–OH`, drawing).
7. **Same formula, different molecule ({{isomer}})**: ethanol vs dimethyl ether side by side (both C2H6O), butane vs isobutane.
8. **Count atoms → formula**: ball-style structure (pick from methanol, carbon dioxide, ethanol, acetic acid, phosphoric acid) with element legend chips; below it a live count line (`C 1 · H 4 · O 1`) built from `Chem.mol.counts`, then the formula in conventional writing (`formulaHtml(formulaDisplay)`); toggle skeletal ↔ ball.
9. Footer note: "3D shape / stereochemistry not shown."

## Naming (`31-tab-naming.js`, keys `naming.*`)
Teaches name decomposition: `[ring?][stem][saturation][locant][group]`.
- Top: prefix table (stems meth…dec ↔ 1…10 carbons). Click a row → shows chain of that length (use `gen.build`), highlights count. FI stem shown (met, et, prop…) via `{en,fi}` per language.
- **Dissector**: curated example chips: methane, ethane, propane, hexane, cyclohexane, ethene, but-1-ene, ethanol, propan-2-one(→"propanone"), ethanoic acid, ethyl ethanoate, cyclohexanol, butan-2-amine ("butan-2-amine"), + more up to ~16 (spec objects stored in `src/data/naming-examples.js` as `{id, spec}`). Select → name rendered as colored segments (part kinds → colors: ring/stem/saturation/locant/group/alkyl; group part uses that group's color). Hover/click a segment → explanation line (`naming.explain(part)`) and the matching atoms highlighted in the structure (`atomRoles`). Under it: row "what the ending tells you" (e.g. `-ol → {{alcohol}}`, `-one → {{ketone}}`, `-oic acid → {{carboxylic acid}}`, `-oate → {{ester}}`, `-amine → {{amine}}`, `-al → {{aldehyde}}`, `-ene/-yne`, `-ane`) as a compact legend table (suffix, group, term link).
- Trivial names line if `naming.trivial` present.
- "More" expander: why numbering starts from the end with the lowest number; "the locant number = carbon position".
- Button "→ Sandbox" with current spec (`Chem.app.go('sandbox',{spec})`).

## Groups (`32-tab-groups.js`, keys `groups.*`)
Grid of 12 cards (one per group id, order: alcohol, ether, aldehyde, ketone, carboxylic_acid, ester, amine, amide, alkene, alkyne, aromatic, phenol). Card collapsed: group name (paired term) + suffix + tiny structure of the example molecule with the group highlighted. Click → expanded: bigger structure, "look for" line, name clue (suffix/prefix), acid/base character badge, "found in" chips (library molecules containing the group; click → Molecules tab), Wikipedia via term. Filter chips on top: all / acidic / basic / neutral. One "compare" aid: ester vs ether vs carboxylic acid ("the C=O decides") as a small 3-up row in an expander.

## Molecules (`33-tab-molecules.js`, keys `mol.*`)
Left list / grid with search and category chips (basic, solvent, everyday, food, medicine, controlled). Select → detail:
- Structure (big). Toggles: show all atoms; group chips (one per group present, click to highlight in group color; "all" highlights each in its own color).
- Names (common + IUPAC, paired FI/EN by current language), formula, wiki link (use `wiki` if present else fallback search by current-language name).
- "How to recognise" (`clue`), list of groups present with term links.
- **Practice mode** toggle: hides names; shows structure only + button "reveal". 
- Controlled-substance note shown (`note`) in a muted bar.
- Deep link: `Chem.app.go('molecules',{mol:id})`.

### Molecules tab addition (T22)
Below the molecule list: collapsed section "Salts & minerals (no drawing)" (`<details>`). Rows from `Chem.data.saltDeck`: common name (paired FI/EN by language), formula (`formulaHtml`), ions as text (`Na⁺ + Cl⁻`; `network:true` → one line "network of atoms, no separate molecules"), clue, wiki fallback link on the chem name. Search box of the tab also matches deck entries.

## Sandbox (`34-tab-sandbox.js`, keys `sandbox.*`)
Controls: family (chain | ring), length slider/stepper (chain 1–10; ring 3–8), saturation (ane/ene/yne; ring: ane/ene), position selectors (shown only when needed and with valid range), group select (none, alcohol, aldehyde, ketone, carboxylic acid, amine, ester; options disabled with a one-line reason when invalid for current family), ester alkyl length stepper (ester only). Invalid combos auto-correct to nearest valid and show a one-line notice (no error dialogs).
Output: structure (explicit-atoms toggle), name in EN and FI (both always shown; current language bold), colored name segments (same as Naming tab dissector, hover → atom highlight + explanation), formula, trivial name if any, "group" term link, copy-name button. Preset buttons: "propane", "ethanol", "acetone", "cyclohexanol", "ethyl ethanoate". Accepts `params.spec` to prefill. Randomize button.
