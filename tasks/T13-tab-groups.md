# T13 — Groups tab

**Needs:** T02, T03, T04, T06, T07, T08. **Read:** `spec/05-tabs.md` (§Groups + general paragraph), `spec/07-design.md`.

## Create
- `src/js/32-tab-groups.js`: registers tab `groups`:
  - Filter chips (all / acidic / basic / neutral; reads `Chem.data.groups[id].acidBase`; phenol counts as acidic).
  - 12 cards in the order in spec 05. Collapsed: paired group term, suffix/prefix line, small structure of `example` molecule with that group highlighted (`draw.svg(mol,{highlight:id})`).
  - Expanded (click/Enter): larger structure, `look` line, suffix & prefix, acid/base badge (icon + text), "found in" chips = library molecules whose `groups` include the id (click → `Chem.app.go('molecules',{mol:id})`), Wikipedia link through the term. 
  - "Compare" `<details>`: ester vs ether vs carboxylic acid in a 3-up row (ethyl_acetate, diethyl_ether, acetic_acid), each with its group highlighted and one sentence ("the C=O decides" idea) EN+FI.
  - Only one card expanded at a time (accordion).
- `src/data/ui-groups.js`: EN+FI strings.
- `src/styles/31-groups.css`.
- `test/tab-groups.test.mjs`: 12 cards; each card's highlighted SVG has `.hl[data-group=id]`; filter chips hide/show cards correctly (acidic → carboxylic_acid, phenol only; basic → amine only); found-in chips resolve to existing molecule ids; accordion behaviour; EN/FI render without `⟦`.

## Acceptance
`npm run check` green.

## Out of scope
Quiz, naming legend (T12).
