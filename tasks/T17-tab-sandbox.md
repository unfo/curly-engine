# T17 — Sandbox tab

**Needs:** T04, T09, T10, T02. **Read:** `spec/05-tabs.md` (§Sandbox + general paragraph), `spec/07-design.md`.

## Create
- `src/js/34-tab-sandbox.js`: registers tab `sandbox`; accepts `params.spec`.
  - Controls per spec 05: family, length (stepper + range, bounds by family), saturation, position selectors (shown only when relevant, options limited to the valid range from `Chem.gen.validate` rules), group select (invalid options disabled with the blunt reason from `err.*` keys as `title`), ester alkyl stepper (ester only), presets (propane, ethanol, acetone, cyclohexanol, ethyl ethanoate), randomize.
  - Any control change → `Chem.gen.normalize(spec)`; if `changed` non-empty show a one-line notice (`sandbox.adjusted` with the field list), never an error dialog.
  - Output: structure (toggle show-all-atoms), names EN and FI both shown (current language bold) as colored segments (use `Chem.ui.nameSegments` from T12's `29-name-segments.js`), hover/focus highlight atoms via `atomRoles`, explanation line, formula (mono), trivial name if any, group term link, copy-name button (`navigator.clipboard` if present, else select-text fallback; show `common.copied`).
  - Layout: controls left, output right; stacked below 640px.
- `src/data/ui-sandbox.js`: EN+FI strings.
- `src/styles/34-sandbox.css`.
- `test/tab-sandbox.test.mjs`: default render; setting n=4+alcohol+pos2 shows `butan-2-ol` / `butan-2-oli`; switching group to ketone keeps valid; selecting ene while group set auto-corrects and shows notice; ring + aldehyde option disabled; ester shows alkyl stepper and `ethyl ethanoate` for 2/2; randomize 50× never throws and always yields valid spec; deep link with `params.spec` prefills; EN/FI no `⟦`.

## Acceptance
`npm run check` green.

## Out of scope
Branching, multiple groups, free-text name input.
