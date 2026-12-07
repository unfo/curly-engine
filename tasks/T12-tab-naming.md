# T12 — Naming tab

**Needs:** T02, T04, T09, T10. **Read:** `spec/05-tabs.md` (§Naming + general paragraph), `spec/07-design.md` (§name-part colors).

## Create
- `src/data/naming-examples.js`: `Chem.data.namingExamples = [{id, spec}, …]` ~16 curated examples (methane, ethane, propane, hexane, cyclohexane, ethene, but-1-ene, ethyne, ethanol, butan-2-ol, propanone, ethanal, ethanoic acid, ethyl ethanoate, cyclohexanol, butan-2-amine). Specs valid per `Chem.gen.validate`.
- `src/js/29-name-segments.js`: `Chem.ui = Chem.ui || {}; Chem.ui.nameSegments(parts, {onActive, activeIndex})` → DOM element of `<button>` segments (colors/underline per kind, spec 07). No DOM at load (function only). Reused by the Sandbox tab (T17).
- `src/js/31-tab-naming.js`: registers tab `naming` (uses `Chem.ui.nameSegments`):
  1. Stem table from `Chem.naming.stemTable()` (n, EN stem, FI stem). Click a row → shows a chain of that length (generator, alkane) with a count label; keyboard accessible.
  2. Example chips → dissector: colored name segments (`<button>` per part; color rules in spec 07; underline style per kind so not color-only), structure SVG, explanation line for the active part (from `naming.explain`), hover/focus/click highlights the matching atoms via `draw.svg(..., {highlight:{atoms:…, color:…}})` using `atomRoles` (map: stem→stem atoms, group→group atoms, saturation/locant→unsat atoms if any else stem atoms, alkyl→alkyl atoms, ring→stem atoms). Shows EN and FI names (current language bold), trivial name if present, formula.
  3. Suffix legend table (`-ane/-ene/-yne/-ol/-al/-one/-oic acid/-oate/-amine`) with the group term links (`{{t:…}}`) and the FI endings.
  4. `<details>` "numbering": 2–3 lines on lowest locant + position number meaning.
  5. Button → Sandbox: `Chem.app.go('sandbox', {spec})`.
- `src/data/ui-naming-tab.js`: all strings EN+FI (blunt).
- `src/styles/30-naming.css`: segment chips (kinds), table, legend.
- `test/tab-naming.test.mjs`: renders in EN/FI; all examples selectable; segment concatenation equals displayed name; clicking a `group` segment adds a `.hl` element (highlight) in the SVG; FI name for `butan-2-ol` example is `butan-2-oli`; the → Sandbox button calls `Chem.app.go` with the same spec (spy).

## Acceptance
`npm run check` green.

## Out of scope
Free-form name parsing (user typing arbitrary names) — not required.
