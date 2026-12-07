# T11 — Basics tab

**Needs:** T01, T02, T04, T06, T09 (+T10 for names). **Read:** `spec/05-tabs.md` (§Basics + general paragraph), `spec/07-design.md`.

## Create
- `src/js/30-tab-basics.js`: registers tab `basics` (labelKey `tab.basics`) with sections 1–7 from spec 05 as `<details>` cards (first open) plus the footer note. (Section 8 "Count atoms → formula" is added later by T20; leave a clearly marked insertion point.)
  - Structures from library (`Chem.mol.byId`) or `Chem.gen.build` + `Chem.draw.svg`; every structure SVG wrapped in a `figure` with caption (name in current language).
  - Section 2/3 mini illustrations: small hand-written inline SVG strings built in the file (H–H shared pair; methane shared pairs; Na⁺ + Cl⁻ with arrow). Keep each ≤ 25 lines of SVG, themed with CSS vars, text labels via `Chem.t`.
  - Section 5: pH strip inline SVG (gradient 0–14, tick labels, 5 example markers with `common.approx` label), plus two structures with highlighted groups (acetic acid → carboxylic_acid, methylamine → amine).
  - Section 6 interactive: select (ethanol, acetic acid, benzene, aspirin) + "show all atoms" checkbox re-renders SVG; the 3 reading rules below it.
  - Section 7: ethanol vs dimethyl ether side by side with matching formula label; butane vs isobutane.
  - Footer: `common.no_3d_note`.
- `src/data/ui-basics.js`: all strings EN+FI, blunt; key terms via `{{t:id}}` (covalent_bond, ionic_bond, single/double/triple_bond, acid, base, ph, neutralization, carboxylic_acid, amine, skeletal_formula, structural_formula, molecular_formula, isomer, valence_electron, electron…). Section titles + 1–3 line bodies; "more" expander text optional (≤ 2 lines).
- `test/tab-basics.test.mjs` (jsdom via `test/helpers/dom.mjs`): tab renders in EN and FI without `⟦`; 7 `<details>`; at least 8 `svg.mol`; toggling "show all atoms" changes SVG (more `.hatom`); FI render text differs from EN; wiki links present with `href` containing `wikipedia.org` and `rel` noopener; switching language re-renders without exceptions.

## Acceptance
`npm run check` green. Sparse default view (only the first card open), no wall of text (each card body ≤ ~60 words visible by default).

## Out of scope
Quiz links, other tabs.
