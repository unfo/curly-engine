# T02 — Glossary + base UI strings

**Needs:** T01. **Read:** `spec/01-architecture.md` (§Terms), `spec/08-glossary.md`.

## Create
- `src/data/terms.js`: every term from the seed table in `spec/08-glossary.md` → `Chem.data.terms[id] = {en, fi, def:{en,fi}, ...}`.
  - `wikiEn/wikiFi` ONLY for `covalent_bond` (`Covalent bond` / `Kovalenttinen sidos`). Everything else: omit (fallback search link).
  - Write a `def` (≤ 140 chars, blunt, plain, correct) in both languages for ALL terms. Example: covalent_bond → en "Two atoms share electrons. Holds most organic molecules together." / fi "Kaksi atomia jakaa elektroneja. Pitää useimmat orgaaniset molekyylit koossa." Finnish must be natural school-level Finnish. Flag unsure with `// FI?` and list them in `STATUS.md`.
  - Add extra terms: `methyl`/`metyyli`, `ethyl`/`etyyli`, `solvent`/`liuotin`, `carbon`/`hiili`, `hydrogen`/`vety`, `oxygen`/`happi`, `nitrogen`/`typpi`, `chain`/`ketju`, `ring`/`rengas`, `substituent`/`sivuryhmä`.
- `src/data/ui-app.js`: keys (EN/FI):
  `app.title` ("Chem Tutor" both), `tab.basics|naming|groups|molecules|quiz|sandbox` (Basics/Perusteet, Naming/Nimeäminen, Groups/Ryhmät, Molecules/Molekyylit, Quiz/Visa, Sandbox/Hiekkalaatikko), `lang.label`, `common.more`, `common.less`, `common.close`, `common.show_all_atoms`, `common.hide_all_atoms`, `common.reveal`, `common.next`, `common.check`, `common.reset`, `common.copy`, `common.copied`, `common.wikipedia`, `common.approx`, `common.formula`, `common.name`, `common.iupac_name`, `common.groups_present`, `common.how_to_recognise`, `common.controlled_note` (EN "Controlled substance in many jurisdictions. Shown for structure reading only." FI natural equivalent), `common.no_3d_note` (EN "3D shape (stereochemistry) is not shown." FI equivalent), `common.go_sandbox`, `common.all`, `common.none`.
- `test/data-terms.test.mjs`: all seed ids present; every term has en, fi, def.en, def.fi; `Chem.terms.url('covalent_bond')` in FI → `https://fi.wikipedia.org/wiki/Kovalenttinen_sidos`; another term in FI → Special:Search URL with `go=Go`.

## Acceptance
- `npm run check` green; coverage test now sees real keys.
- Header shows real title/tab labels in both languages (jsdom smoke asserts tab text differs between `fi` and `en` loads).

## Out of scope
Tab content strings (each tab task owns its `ui-<area>.js`).
