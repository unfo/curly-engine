# T04 — Skeletal SVG renderer

**Needs:** T03. **Read:** `spec/03-renderer.md`, `spec/07-design.md` (§tokens, group colors).

## Create
- `src/js/11-draw.js`: `Chem.draw.svg(mol, opts)` per spec 03 (default skeletal, explicit mode, highlighting, label orientation, double-bond offset logic, triple bonds, responsive viewBox, `<title>`). Pure string output; deterministic; uses `Chem.mol.implicitH/neighbors/rings`.
  - Split into helpers inside the file (bonds, labels, hydrogens, highlight). If the file approaches 500 lines, move explicit-H placement into `src/js/11b-draw-hydrogens.js`.
  - Colors by CSS variables only (`var(--ink)`, `var(--el-O)`, `var(--g-<id>)`) so light/dark just works.
- Also implement spec 03 §Single-atom molecules, §Ball style (`style:'ball'`) and `Chem.draw.legend(mol)`. Put ball style + legend in `src/js/11c-draw-ball.js` if `11-draw.js` would exceed ~500 lines.
- `src/styles/20-structures.css`: `.mol` svg defaults (`color: var(--ink)`, stroke linecap round), `.hl` blob opacity, `.hatom` smaller/dim, `.atom.el-*` fill, hover/focus styles for `.hl`.
- `test/draw.test.mjs` (fixtures from `test/fixtures/mols.mjs`): checks listed in spec 03 §Tests, plus: aceticAcid default contains `OH` or `HO` label and a `=O`-style double bond (2 parallel lines); benzene has 3 double-bond line pairs inside the ring and none outside; ethene symmetric double; explicit ethanol: `.hatom` count 6; viewBox expands in explicit mode; determinism; highlight object form with raw atoms; `dim:true` sets opacity on non-highlighted group wrapper.
- Extra tests: single-atom skeletal labels (methane/water/hcl fixtures); ball style: circle counts equal heavy atoms + H (methane 5, co2 3, ethanol 9), legend contains chips for exactly the elements present, no `<text>` labels inside ball atoms; phosphoricAcid renders with 3 H on O.
- A dev helper `tools/render-svg.mjs <moleculeId|fixtureName> [--explicit] [--highlight=ester] > out.svg` (loads Chem via test loader; fixtures by name or library by id) for debugging. Optional: if `rsvg-convert`/`sharp` unavailable skip PNG.

## Acceptance
- `npm run check` green.
- Visual sanity (if you can rasterise an SVG with any available tool, do so once for ethanol, acetic acid, benzene and inspect): bonds meet labels without overlap, no clipped text.

## Out of scope
Stereo wedges, charges, tooltips, interactivity (callers wrap the SVG).
