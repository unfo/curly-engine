# 07 Design

Look: compact, calm, tool-like. Follows system light/dark via `prefers-color-scheme` (CSS variables; no JS theme logic). No external fonts: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; mono for formulas: `ui-monospace, "SF Mono", Consolas, monospace`.

## CSS tokens (`src/styles/00-tokens.css`)
Light (`:root`) / Dark (`@media (prefers-color-scheme: dark) :root`):
```
--bg:#f7f7f5 | #14161a        --panel:#ffffff | #1c1f25     --panel-2:#f0f0ec | #23272f
--ink:#1d2127 | #e6e8eb       --ink-2:#555d68 | #9aa3ae     --line:#d9dbd6 | #343a44
--accent:#2b6cb0 | #6aa8ff    --good:#2f855a | #5fd08f      --bad:#c53030 | #ff7b72
--el-O:#d03a3a | #ff7b72      --el-N:#2f5fd0 | #7aa2ff      --el-S:#a07a00 | #e3c24a
--el-C:#4a4f57 | #8b929c      --el-H:#e9ebee | #d5d9de      --el-P:#e07b00 | #ff9f2e      --el-Cl:#2f9e44 | #51cf66
--g-alcohol:#2b6cb0|#6aa8ff   --g-phenol:#6b46c1|#b794f4     --g-ether:#2c7a7b|#4fd1c5
--g-aldehyde:#c05621|#f6ad55  --g-ketone:#b7791f|#ecc94b     --g-carboxylic_acid:#c53030|#fc8181
--g-ester:#2f855a|#68d391     --g-amine:#3182ce|#63b3ed      --g-amide:#97266d|#f687b3
--g-alkene:#718096|#a0aec0    --g-alkyne:#4a5568|#cbd5e0     --g-aromatic:#805ad5|#d6bcfa
--g-generic:#e0a000|#f2c94c
--radius:10px  --gap:12px  --maxw:980px
```
Name-part colors in Naming/Sandbox: ring `--accent`, stem `--ink`, saturation `--g-alkene`, locant `--ink-2`, group → its `--g-*`, alkyl `--g-ester`. Always accompany color with underline style or position so meaning is not color-only.

## Layout
- Max width 980px centered; header (title left, language toggle right); tab bar below (scrolls horizontally on narrow screens); content panels as `--panel` cards with 1px `--line` border and `--radius`.
- Responsive: single column < 640px; molecule grids 2→1 columns; SVG structures `width:100%`.
- Font sizes: base 16px; line-height 1.5; headings modest (h2 1.25rem). Dense but readable; no hero sections, no animations beyond 120ms opacity/transform transitions (respect `prefers-reduced-motion`).
- Buttons: min 40px tap height; focus-visible outline 2px `--accent`.
- Term component: `.term` underline-dotted; alt-language text `.term-alt` in `--ink-2` smaller; wiki icon `.wiki` small, `--accent`.

## A11y
- Tabs: `role=tablist/tab/tabpanel`, arrow-key navigation, `aria-selected`.
- Structures: `role=img` + `<title>`; quiz option buttons have text alternative (name or "structure option N").
- Color not sole signal (✓/✗ icons, underline styles).
- Language toggle: `aria-pressed`; `<html lang>` updated.
- Contrast ≥ 4.5:1 for body text in both themes (check tokens manually).
