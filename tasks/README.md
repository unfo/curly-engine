# Task graph

Each ticket is self-contained and sized for one Sonnet-class agent run using < 50–60% of its context. Read only the spec files a ticket lists.

| id | file | needs | spec files to read |
|---|---|---|---|
| T00 | T00-scaffold.md | – | 01, 07 |
| T01 | T01-core-i18n.md | T00 | 01 |
| T02 | T02-glossary-ui-data.md | T01 | 01, 08 |
| T03 | T03-mol-model.md | T00, T02 | 02, 03 (mol part), 08 (group table) |
| T04 | T04-renderer.md | T03 | 03, 07 |
| T05 | T05-smiles-tool.md | T03 | 02 |
| T06 | T06-molecules-a.md | T05 | 02 |
| T07 | T07-molecules-b.md | T05 | 02 |
| T08 | T08-molecules-c.md | T05 | 00 (substance rule), 02 |
| T09 | T09-generator.md | T03 | 02, 04 |
| T10 | T10-naming.md | T09 | 04 |
| T11 | T11-tab-basics.md | T01,T02,T04,T09,T06 | 05 (Basics), 07 |
| T12 | T12-tab-naming.md | T04,T09,T10,T02 | 05 (Naming), 07 |
| T13 | T13-tab-groups.md | T04,T06,T07,T08,T03 | 05 (Groups), 07 |
| T14 | T14-tab-molecules.md | T04,T06,T07,T08 | 05 (Molecules), 07 |
| T15 | T15-quiz-engine.md | T09,T10,T06,T07,T08 | 06 |
| T16 | T16-tab-quiz.md | T15,T04 | 06 (UI), 07 |
| T17 | T17-tab-sandbox.md | T04,T09,T10,T12 | 05 (Sandbox), 07 |
| T19 | T19-molecules-d.md | T05, T06 | 02 |
| T20 | T20-quiz-formula.md | T15, T16, T04, T11, T19 | 06, 05 (Basics), 03 (Ball) |
| T21 | T21-molecules-e.md | T05, T19 | 02 |
| T22 | T22-salt-deck-quiz.md | T15, T16, T14, T19, T21 | 02, 05, 06 |
| T18 | T18-integration-qa.md | all (incl. T19–T22) | 00, 01 (Build), 07 |

## Order (sequential safe order)
T00 → T01 → T02 → T03 → T04 → T05 → T06 → T07 → T08 → T09 → T10 → T15 → T11 → T12 → T13 → T14 → T16 → T17 → T19 → T21 → T20 → T22 → T18

## Parallel-safe groups (only if the orchestrator wants speed; each touches disjoint files)
- After T02: {T03}
- After T03: {T04, T05, T09}
- After T05: {T06, T07, T08}
- After T09: {T10}
- After T04+T09+T10+data: {T11, T12, T13, T14, T15}, then {T16, T17}
Parallel runs must each commit only their own files and rebase before push (`git pull --rebase`). If in doubt, run sequentially.
