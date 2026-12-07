# 03 Renderer (`Chem.draw`, `src/js/11-draw.js`) and mol utils (`Chem.mol`, `src/js/10-mol.js`)

## `Chem.mol` API (pure)
- `Chem.mol.implicitH(mol)` → `number[]` per atom; allowed valences per element in spec 02 (smallest allowed valence ≥ Σ bond order; Cl: 1; P: 3 or 5; N: 3 or 5; S: 2/4/6).
- `Chem.mol.formulaDisplay(mol)` → `mol.formulaDisplay || mol.formula`. `Chem.mol.formulaHtml(str)` → string with digits as `<sub>`.
- `Chem.mol.counts(mol)` → `{C:2,H:6,O:1}` element counts including implicit H.
- `Chem.mol.formula(mol)` → Hill-order string (`C9H8O4`, `CH4`, `H2O`, `H3N`). Counts include implicit H.
- `Chem.mol.neighbors(mol)` → `number[][]` adjacency by atom index.
- `Chem.mol.rings(mol)` → array of atom-index arrays (smallest set of smallest rings; simple cycle-basis is fine for these molecules).
- `Chem.mol.validate(mol)` → `{ok, errors[]}` per `spec/02-data-schemas.md` rules.
- `Chem.mol.byId(id)`, `Chem.mol.all()`, `Chem.mol.byCategory(cat)` over `Chem.data.molecules`.
- `Chem.mol.groupsOf(mol)` → distinct group ids present, ordered by precedence.

## `Chem.draw.svg(mol, opts)` → string `<svg …>…</svg>`
Options (all optional): 
```
explicit:false      // true → label every C and draw every H as its own atom
highlight:null      // group id string | array of ids | array of atom indices (numbers) | {atoms:[...], color:'--g-ester'}
dim:false           // true → non-highlighted parts at 35% opacity (when highlight set)
scale:40            // px per bond length (viewBox is in px = units*scale)
padding:0.9         // bond lengths around structure
stroke:2            // bond stroke px at scale 40 (scales proportionally)
style:'skeletal'    // 'skeletal' | 'ball' (see below)
title:null          // adds <title> for a11y; default: mol.name in current language
labelAtoms:false    // draw tiny atom index numbers (debug)
```
Output is responsive: `viewBox` set, `width="100%"`, `style="max-width:{px}px"`; no fixed height attr. `role="img"` + `<title>`.

## Skeletal conventions (default mode)
- Carbon: no label, vertex implied. Hydrogens on carbon: hidden.
- Heteroatoms (N, O, S) labeled, with implicit H appended: `OH`, `NH2`, `NH`, `O`, `N`, `SH`. Subscript digits via `<tspan baseline-shift="sub" font-size="75%">`. 
- Label orientation: if mean neighbor x is to the **right** of the atom (neighbors to the right) write H-first (`HO`, `H2N`) so the heteroatom letter sits next to the bond; else write `OH`, `NH2`. The heteroatom letter is the anchor: it must be centered on the atom position, the H part extends sideways.
- Bonds end at a gap (≈0.28 bond length) before labeled atoms; no gap at unlabeled carbons.
- Single: 1 line. Double: 2 parallel lines. Triple: 3 lines (center + 2).
  - Double bond in a ring: second line offset toward the ring interior (shorter by ~15% each end).
  - Double bond not in a ring with substituents on both sides: offset to the side with more neighbors; terminal `C=O`/`C=C` (one end has degree 1): draw symmetric (two lines straddling the axis).
  - Triple bond: always symmetric lines; neighbors collinear.
- Aromatic rings are stored Kekulé; draw as given (alternating double bonds). No inner circle.
- Line caps round. Stroke color `var(--ink)`; heteroatom label colors `var(--el-O)`, `var(--el-N)`, `var(--el-S)`.

## Single-atom molecules (methane, water, ammonia, HCl)
Skeletal mode with exactly one heavy atom: draw the element label with its H count, centered (`CH4`, `H2O`, `NH3`, `HCl`), same label styling. Explicit mode: the atom + H atoms around it (tetrahedral-ish flat layout: CH4 at 90° steps, H2O bent 105°, NH3 three at 120° spread, HCl linear). Ball style: same as explicit.

## Ball style (`style:'ball'`)
Flat 2D "ball-and-stick" imitating the 3D puzzle look: implies explicit atoms (all H drawn, hydrogens placed as in explicit mode). Bonds are the same line drawing (underneath, stroke `var(--ink-2)`), atoms are filled circles on top: radius 0.30 for heavy atoms, 0.19 for H; fills `var(--el-C)`, `var(--el-H)`, `var(--el-N)`, `var(--el-O)`, `var(--el-S)`, `var(--el-P)`, `var(--el-Cl)`, 1px darker stroke, no text labels inside. Highlighting blobs still work (drawn behind). `Chem.draw.legend(mol)` → HTML string of small colored chips with element symbols present (used under ball-style structures in quizzes). Bond lines are not gap-shortened in ball style.

## Explicit mode
- Every carbon gets a `C` label (small, neutral color), heteroatoms keep letter + their H drawn as separate `H` atoms too (no combined `OH` labels).
- Each implicit H drawn as label `H` connected by a short bond (length 0.55) at a free angle: compute free directions by taking the angles of existing bonds and placing H's evenly in the largest gaps (for sp3 with 2 neighbors → spread in the two largest gaps; for 3 sp2 neighbors → none; etc.). Overlap with other atoms must be avoided; if a placement is within 0.45 of any atom, rotate by 15° steps (max 12 tries) then accept.
- viewBox must include the H atoms.

## Highlighting
- For each highlighted group (or atom set): draw behind the structure, in the group's color (`var(--g-<id>)`, see 07-design), at `fill-opacity:.28`: a circle r = 0.42 bond length at each atom + a rounded line (stroke-width = 0.84 bond length, round caps) along every bond whose two atoms are both in the set. Result: a soft blob.
- Multiple groups: each its own color, drawn in precedence order, later on top.
- `highlight` with raw atom indices uses color `--g-generic` unless `{atoms,color}` object form is used.
- Group blobs must not alter the structure's own geometry/viewBox.

## Classes (for CSS/tests)
`svg.mol`, `.bond`, `.atom`, `.atom.el-O`, `.hl` (blob group, `data-group="ester"`), `.hatom`. Elements carry `data-i` (atom index).

## Tests (T04) — in Node, parse the string with simple regex/DOM-less checks
- Water/ethanol/benzene/aspirin render without throwing, contain `<svg`, `viewBox`, right number of `<line>`-ish bond elements for double/triple.
- Ethanol default: contains label `OH` (or `HO`) and no `>C<`; explicit: contains 2 `C` labels and 6 `H` atoms (`.hatom` count = 6).
- Highlight 'alcohol' on ethanol adds a `.hl[data-group="alcohol"]`.
- Output deterministic (same input → identical string).
- Single atoms: methane skeletal contains `CH`+`4` label text; water `H`+`2`+`O`; HCl label `HCl`. Ball style carbon dioxide: 3 circles, two double bonds (4 lines), no H. Phosphoric acid (P with valence 5): implicit H on the three O = 3; P has none.
