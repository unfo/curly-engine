# T14 — Molecules tab

**Needs:** T02, T04, T06, T07, T08. **Read:** `spec/05-tabs.md` (§Molecules + general paragraph), `spec/07-design.md`.

## Create
- `src/js/33-tab-molecules.js`: registers tab `molecules`; accepts `params.mol` (deep link). Layout: left list/grid (search input + category chips: basic, solvent, everyday, food, medicine, controlled), right detail panel (below the list on narrow screens).
  - Detail: big structure; toggles (show all atoms; group chips that highlight that group in its color; "all groups" mode highlights each group in its own color); names (common + IUPAC when present, language-aware); formula in mono; wiki link (explicit `wiki` title else fallback search by current-language name: `https://{lang}.wikipedia.org/wiki/Special:Search?search=…&go=Go`); `clue`; groups-present list with term links; `note` in a muted bar if present.
  - Practice mode toggle: hides names/clue (shows structure only); "reveal" button shows them; state resets on molecule change.
  - Search matches EN and FI names and formula (case-insens, diacritics-insensitive for ä/ö/å).
  - List sorted: difficulty then name (current language).
- `src/data/ui-molecules.js`: EN+FI strings, category labels (`mol.cat.basic` … ).
- `src/styles/32-molecules.css`.
- `test/tab-molecules.test.mjs`: list shows all library molecules; search "kofeiini" and "caffeine" both find caffeine; category chip filtering; deep link selects the molecule; practice mode hides name until reveal; group chip adds `.hl` for that group; controlled molecules show the `note`; EN/FI render without `⟦`.

## Acceptance
`npm run check` green.

## Out of scope
Quiz integration, adding molecules.
