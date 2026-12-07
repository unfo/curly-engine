# T01 — i18n, terms, markup, storage

**Needs:** T00. **Read:** `spec/01-architecture.md` (§i18n API, §Terms and Wikipedia links, §Storage).

## Create
- `src/js/01-i18n.js`: `Chem.i18n` (`lang, setLang, onChange`), `Chem.t`, `Chem.pick`. Default language from `navigator.language`; persisted via `Chem.storage` (storage loads later in order only if file numbers say so — storage is `03-`; i18n must lazily call `Chem.storage` at runtime inside functions, never at load). `setLang` sets `document.documentElement.lang` if `document` exists. Missing key → `⟦key⟧` + one-time `console.warn`.
- `src/js/02-terms.js`: `Chem.terms.label/html/url` and `Chem.markup(str)` exactly per spec (tokens `{{t:id}}`, `{{t:id|nopair}}`, `{{t:id|plain}}`, `**bold**`, `` `code` ``; everything else HTML-escaped).
- `src/js/03-storage.js`: `Chem.storage.get/patch/reset` per spec; key `chemtutor.v1`; try/catch everywhere; in-memory fallback.
- Tests: `test/i18n.test.mjs` (default lang from navigator; setLang persists; listeners fire; `{var}` replacement; missing key behaviour), `test/terms.test.mjs` (label pair order per language; url with explicit wiki title vs fallback search URL incl. encoding of `ä`, spaces → `_` for titles; `markup` escaping `<script>`; unknown term), `test/storage.test.mjs` (patch merge incl. nested stats; corrupt JSON in localStorage → `get()` returns defaults; throwing localStorage → fallback).
- Tests use fixtures inserted into `Chem.data.ui` / `Chem.data.terms` inside the test (not real data).
- `test/coverage.test.mjs`: static scan of `src/**/*.js` for `Chem.t('…')`, `Chem.t("…")`, `labelKey:'…'` and `{{t:…}}` ids; asserts every used key exists in `Chem.data.ui` and every term id exists in `Chem.data.terms`; asserts every ui entry and term has non-empty `en` and `fi`. Must pass vacuously now; it gains teeth as data arrives (T02+). Keys built dynamically (template strings) are exempt; document the convention: dynamic keys must be declared in a `// i18n-keys: a.b, c.d` comment which the scan also reads.

## Acceptance
- `npm run check` green. With `Chem.i18n` present, the T00 header toggle appears and switches `aria-pressed` + `<html lang>`.
- No DOM access at load in logic files.

## Out of scope
Real strings/terms (T02).
