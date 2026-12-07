# T00 — Scaffold, build, test harness, app shell

**Needs:** nothing. **Read:** `spec/01-architecture.md`, `spec/07-design.md`.

## Create
- `package.json`: name `chem-tutor`, private, scripts `build/test/validate/check` (see spec 01), devDependency `jsdom`. `npm install`.
- `tools/build.mjs` per spec 01 §Build (syntax-check each file; assert no `</script>` inside JS; print size).
- `tools/validate-molecules.mjs`: stub now — loads Chem via test loader logic (copy minimal loader code or import `test/helpers/load.mjs`), iterates `Chem.data.molecules`; if `Chem.mol && Chem.mol.validate` missing, print "validator not available yet" and exit 0.
- `src/index.template.html`: `<!doctype html>`, `lang="en"`, viewport meta, `<title>Chem Tutor</title>`, `<!--STYLES-->` in head, `<div id="app"></div>`, `<!--SCRIPTS-->` before `</body>`.
- `src/styles/00-tokens.css` (all tokens from spec 07, light+dark) and `src/styles/10-base.css` (reset, layout, header, tab bar, cards, buttons, `.term`, `.wiki`, `<details>` styling, focus ring, reduced-motion).
- `src/js/00-core.js`: creates `Chem` namespace exactly as spec 01, plus `Chem.util` (`esc, h, mulberry32, shuffle, sample, clamp`). `h(tag, attrs, ...children)`: attrs `class`, `dataset`, `on*` handlers, `aria-*`, text children escaped (use textContent), arrays flattened.
- `src/js/28-app.js`: `Chem.app` with `registerTab({id,labelKey,render})`, `hasTab(id)`, `go(id, params)`, `start()`; renders header (title via `(Chem.t||String)('app.title')`, EN|FI toggle only if `Chem.i18n` exists, buttons `aria-pressed`), tab bar (`role=tablist`, arrow keys, `aria-selected`), panel container (`role=tabpanel`); lazy render + dirty-on-lang-change per spec 01; hash routing `#basics|naming|groups|molecules|quiz|sandbox`.
- `src/js/36-placeholders.js`: for each of the 6 tab ids, `if(!Chem.app.hasTab(id)) Chem.app.registerTab({... render: c => c.textContent = 'Coming soon: '+id})`. (T18 deletes this file.)
- `src/js/90-boot.js`: on `DOMContentLoaded` (or immediately if already loaded) call `Chem.app.start()`.
- `test/helpers/load.mjs`: `loadChem()` per spec 01 (same file order as build; share the ordering code with `tools/build.mjs` by exporting `sourceFiles()` from a small `tools/files.mjs`). In-memory `localStorage` stub, stub `document` minimal (`documentElement`, `addEventListener`, `readyState:'loading'`), stub `window`, `navigator:{language:'en-US'}`.
- `test/helpers/dom.mjs`: `loadApp({lang})` → builds (calls build function) and returns `{window, Chem}` from `dist/chem-tutor.html` via jsdom `runScripts:'dangerously'`, `pretendToBeVisual:true`, with `navigator.language` set to `lang`, waits for load.
- `test/build.test.mjs`: build succeeds; dist exists; contains no external URLs except `https://*.wikipedia.org` (regex: no `src="http`, no `href="http` in the template; no `fetch(`/`XMLHttpRequest` in JS).
- `test/smoke.test.mjs`: via `loadApp`: 6 `[role=tab]`, clicking each activates its panel, no thrown errors (`window.onerror` collector empty), `location.hash` updates.
- `.gitignore`: `node_modules/`, `.DS_Store`. (Do NOT ignore `dist/`.)
- `README.md` (repo): 10 lines: what it is, `npm install && npm run check`, open `dist/chem-tutor.html`.

## Acceptance
- `npm run check` green.
- Opening `dist/chem-tutor.html` in jsdom: header, 6 tabs, placeholders, light/dark tokens present.
- Files ≤ 600 lines each.

## Out of scope
i18n implementation (T01), any real tab content.
