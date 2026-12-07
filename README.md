# Chem Tutor

A single-file, offline, bilingual (EN/FI) tutor for reading and naming organic
structures. No runtime dependencies; everything is inlined into one HTML file.

## Use
    npm install && npm run check

Then open `dist/chem-tutor.html` in a browser (file://, no server). `dist/` is committed.
Tabs: Basics, Naming, Groups, Molecules, Quiz, Sandbox. Language toggle EN | FI top right.

## Develop
- `npm run build` writes `dist/chem-tutor.html`; `npm test` runs jsdom/node tests; `npm run validate` checks molecule geometry; `npm run check` does all three.
- `node tools/screenshots.mjs` (needs playwright + chromium, not a dependency) writes `docs/screens/*.png`.

## Add a molecule
1. Add an entry to a roster in `tools/roster/*.json` (SMILES, names, clue, notes; see `tools/README.md`).
2. Regenerate: `python3 tools/smiles2mol.py tools/roster/<x>.json src/data/molecules-<x>.js` (needs RDKit).
3. `npm run check`. Never edit the generated `molecules-*.js` by hand.

## Add a term or string
- Glossary term: add `{en, fi}` to `src/data/terms.js`; use it in text as `{{t:id}}`.
- UI string: add `{en, fi}` under `area.thing` in a `src/data/ui-<area>.js`; use `Chem.t('area.thing')`.
- The coverage test fails on missing keys or empty languages. Unsure Finnish: mark `// FI?`.

## Layout
- `SPEC.md`, `spec/`, `tasks/`: specification and build tickets (read-only).
- `src/js/00-29`: logic (core, i18n, terms, storage, mol, draw, gen, naming, quiz, app shell).
- `src/js/30-89`: tab UIs; `90-boot.js` starts the app. Files are concatenated scripts (no modules).
- `src/data/`: molecules, groups, terms, UI strings. `src/styles/`: CSS tokens and per-tab styles.
- `tools/`: build, molecule validator, smiles2mol, screenshots. `test/`: node:test suites.
- `dist/chem-tutor.html`: built output. `STATUS.md`: decisions and known gaps.
