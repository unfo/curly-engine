# Chem Tutor — SPEC (index)

Single-file, offline, bilingual (FI/EN) interactive chemistry refresher. Built from modular source into one HTML file.

The spec is split so a task only loads what it needs. **Do not read all spec files for every task.** Each ticket in `tasks/` lists exactly which to read.

| File | Contents |
|---|---|
| `spec/00-overview.md` | Goal, user, scope, non-goals, tone, definition of done |
| `spec/01-architecture.md` | Repo layout, build, test, namespace, load order, i18n API, terms/wiki links, storage |
| `spec/02-data-schemas.md` | Molecule, group, term, UI-string schemas; validation rules; molecule roster with formulas |
| `spec/03-renderer.md` | Skeletal SVG renderer behaviour + API |
| `spec/04-naming.md` | Chain/ring generator + EN/FI naming rules + name-part → atom mapping |
| `spec/05-tabs.md` | Content + behaviour of Basics / Naming / Groups / Molecules / Sandbox tabs |
| `spec/06-quiz.md` | Quiz engine + UI + progress storage |
| `spec/07-design.md` | Theme tokens, group colors, layout, a11y |
| `spec/08-glossary.md` | Seed glossary (EN/FI), prefix tables, group naming table |

Task graph: see `tasks/README.md`.
Working rules for the building agent: see `CLAUDE.md`.
