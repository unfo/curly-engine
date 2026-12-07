# 01 Architecture

## Constraints
- Plain JavaScript (ES2019), plain CSS, no framework, no bundler, no runtime dependencies.
- Dev dependencies allowed: `jsdom` only (npm). Python `rdkit` allowed for a dev-time tool only (pip `--break-system-packages`).
- Node >= 18. Tests use `node:test`.
- Output is ONE html file with inlined CSS + JS. No `import`/`export` in source (concatenated scripts sharing a global namespace).

## Repo layout
```
/SPEC.md  /CLAUDE.md  /STATUS.md  /KICKOFF.md  /spec/*  /tasks/*      (given)
/package.json
/tools/build.mjs                 concatenates src → dist
/tools/validate-molecules.mjs    runs Chem.mol.validate over all molecule data
/tools/smiles2mol.py             dev-time RDKit → molecule data converter (T05)
/tools/molecules.json            roster input for smiles2mol (T05)
/src/index.template.html         shell with <!--STYLES--> and <!--SCRIPTS--> markers
/src/styles/*.css                concatenated in filename order
/src/js/NN-name.js               concatenated in filename order (see load order)
/src/data/*.js                   data files, concatenated after /src/js/0x-core files (see order)
/test/*.test.mjs                 node:test, load source via test/helpers/load.mjs
/dist/chem-tutor.html            build output, COMMITTED
/docs/screens/                   optional screenshots
```

## Build (`node tools/build.mjs`)
1. Read `src/index.template.html`.
2. Replace `<!--STYLES-->` with `<style>` + all `src/styles/*.css` sorted by name.
3. Replace `<!--SCRIPTS-->` with ONE `<script>` containing, in this order:
   a. `src/js/00-*.js` … `src/js/29-*.js` (core/logic, sorted by name)
   b. `src/data/*.js` (sorted; data files only push into `Chem.data.*`)
   c. `src/js/30-*.js` … `src/js/89-*.js` (features/tabs, sorted)
   d. `src/js/90-*.js` (boot)
   Each file is wrapped by the build in `/* ---- file ---- */` comment lines. Files must not rely on being wrapped in a function; each file wraps its own IIFE if it needs privacy.
4. Write `dist/chem-tutor.html`. Fail with non-zero exit if any source file has a syntax error (`new Function(code)` check per file).
5. Escape `</script>` occurrences inside JS (should not exist; build asserts).

## Namespace
Single global `Chem` created in `src/js/00-core.js`:
```
Chem = { data:{ ui:{}, terms:{}, molecules:[], groups:{}, ... }, util:{}, i18n:{}, storage:{}, mol:{}, draw:{}, gen:{}, naming:{}, quiz:{}, tabs:{}, app:{} }
```
Logic modules (`mol`, `draw`, `gen`, `naming`, `quiz`, `i18n`, `util`) must NOT touch `document`/`window` at load time and must be testable in plain Node (`draw.svg` returns a string).
UI modules (`tabs.*`, `app`) may use DOM, but only inside functions called from boot.

## Test loader
`test/helpers/load.mjs` exports `loadChem()` which: reads the same file order as the build (a–c), evaluates it with `vm.runInNewContext` in a context with stub `document`/`window`/`localStorage` (in-memory), returns `context.Chem`. Tests never import `dist`. The jsdom smoke test (`test/smoke.test.mjs`) loads `dist/chem-tutor.html` with `runScripts:'dangerously'` and clicks through tabs.

## npm scripts
```
build     node tools/build.mjs
test      node --test test/
validate  node tools/validate-molecules.mjs
check     npm run build && npm test && npm run validate
```

## i18n API (`Chem.i18n`, file `src/js/01-i18n.js`)
- Languages: `'en' | 'fi'`. Default from `navigator.language` (starts with `fi` → `fi`, else `en`); persisted choice overrides.
- `Chem.i18n.lang()` → current. `Chem.i18n.setLang(l)` → sets, persists, fires listeners, sets `document.documentElement.lang`.
- `Chem.i18n.onChange(fn)` → subscribe. `fn(lang)`.
- `Chem.t(key, vars?)` → string from `Chem.data.ui[key][lang]`; `{name}` placeholders replaced from `vars`. Missing key → returns `⟦key⟧` and `console.warn` once. Test enforces no missing keys used in source (regex scan for `Chem.t('…')`).
- `Chem.pick(obj)` → `obj[lang]` for `{en,fi}` objects (falls back to `en`).
- UI string table entries: `Chem.data.ui['tab.basics'] = {en:'Basics', fi:'Perusteet'}`. Key naming: `area.thing` (e.g. `quiz.next`, `sandbox.chain_length`). Each tab task adds its own keys in its own data file `src/data/ui-<area>.js` to avoid merge conflicts.

## Terms and Wikipedia links (`Chem.terms`, `src/js/02-terms.js`)
Term data: `Chem.data.terms[id] = { en:'covalent bond', fi:'kovalenttinen sidos', wikiEn?:'Covalent bond', wikiFi?:'Kovalenttinen sidos', def?:{en,fi} }`.
- `Chem.terms.label(id, {pair=true})` → plain text: `pair` → `"covalent bond (kovalenttinen sidos)"` in EN mode, `"kovalenttinen sidos (covalent bond)"` in FI mode.
- `Chem.terms.html(id, opts)` → `<span class="term" data-term="id"><span class="term-main">…</span> <span class="term-alt">(…)</span> <a class="wiki" href="…" target="_blank" rel="noopener noreferrer" aria-label="Wikipedia: …" title="Wikipedia">↗</a></span>`.
- Wiki URL: `https://{lang}.wikipedia.org/wiki/{encodeURIComponent(title.replace(/ /g,'_'))}` if `wikiEn`/`wikiFi` set for current lang; otherwise **fallback** `https://{lang}.wikipedia.org/wiki/Special:Search?search={encodeURIComponent(termInThatLang)}&go=Go` (jumps straight to an exact-title article if it exists, else shows search). Prefer the fallback unless a title is known-good; do not guess titles.
- Markup in content strings: `{{t:covalent_bond}}` → `Chem.terms.html('covalent_bond')`; `{{t:covalent_bond|nopair}}` → no alt text; `{{t:covalent_bond|plain}}` → text only. `Chem.markup(str)` → HTML string: escapes everything else, converts the `{{t:…}}` tokens, and `**bold**`, `` `code` ``. Unknown term id → renders `⟦id⟧` + console.warn.
- Test enforces every `{{t:id}}` used in `src/` exists in `Chem.data.terms` and that every term has `en` and `fi`.

## Storage (`Chem.storage`, `src/js/03-storage.js`)
- One localStorage key `chemtutor.v1` holding JSON `{ lang?, stats:{ [topic]:{seen,correct} }, bestStreak, rounds }`.
- All access wrapped in try/catch; on failure falls back to in-memory object silently.
- API: `Chem.storage.get()` → object (never throws); `Chem.storage.patch(partial)` merges shallowly (stats merged one level deep); `Chem.storage.reset()`.

## Utilities (`Chem.util`, `src/js/00-core.js`)
`esc(str)`, `h(tag, attrs, ...children)` (DOM builder; only called from UI code), `mulberry32(seed)` seeded RNG, `shuffle(arr, rng)`, `sample(arr, n, rng)`, `clamp`.

## UI shell (`src/js/28-app.js`, T00)
- `Chem.app.registerTab({id, labelKey, render(container)})`; shell renders tab bar (buttons with `role="tab"`), calls `render` lazily on first activation and again on language change (`i18n.onChange` → re-render active tab; inactive tabs mark dirty and re-render on activation).
- URL hash `#basics|naming|groups|molecules|quiz|sandbox` selects tab; hash updates on switch. Cross-tab links: `Chem.app.go('molecules', {mol:'aspirin'})` → tab gets `params` in `render(container, params)`.
- Header: title, language toggle button group (EN | FI), "reset progress" lives in Quiz tab only.
