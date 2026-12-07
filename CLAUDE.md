# CLAUDE.md — working rules for the building agent

You are building **Chem Tutor** from `SPEC.md` + `tasks/`. The owner is NOT present. Do not ask questions. Decide, log, continue.

## Process (per task)
1. Read this file, then `STATUS.md`, then your ticket `tasks/Txx-*.md`. Read ONLY the spec files the ticket lists. Do not read other tickets or unrelated spec files (context budget: stay under ~50% of your window).
2. Check ticket prerequisites in `STATUS.md` are `done`. If a prerequisite is not done, do that task first (in a fresh subagent if you can), then return.
3. Implement exactly the ticket scope. No extras, no refactors of finished modules (except trivial bug fixes needed by your ticket — log them).
4. Verify with the ticket's commands (`npm run check` at minimum once T00 exists). Fix failures. Max 3 fix cycles per failing check; then simplify the feature (smallest thing that satisfies acceptance criteria), log under "Known gaps" in `STATUS.md`, move on.
5. Update `STATUS.md`: mark task `done`, add 1–3 line notes (what exists, API deviations, gaps). Keep it short.
6. Commit: `git add -A && git commit -m "Txx: <short title>"` then `git push` (branch below). Always include the generated `dist/chem-tutor.html` after `npm run build` so the owner can open the latest build.
7. Report back in ≤ 8 lines: task, status, files touched, anything the next task must know.

## Git
- Work on branch `build/initial` (create from default branch if absent). One commit per task. Push after each task.
- After T18: open ONE pull request `build/initial` → default branch (`gh pr create` if available) with a short description of what exists, how to open `dist/chem-tutor.html`, known gaps. If `gh`/remote is unavailable, leave the branch pushed and say so in STATUS.md.
- Commit/PR attribution lines: follow the session's own instructions.

## Hard rules
- No runtime dependencies, no CDN/fonts/network calls from the app. Dev-only deps: `jsdom`; Python `rdkit` for `tools/smiles2mol.py` only.
- Source files are concatenated scripts (no `import`/`export`). Logic modules touch no DOM at load. See `spec/01-architecture.md`.
- `spec/` and `tasks/` are read-only. If the spec is ambiguous or contradicts itself, choose the simplest consistent reading, record it in `STATUS.md` → "Decisions".
- Every user-visible string has EN and FI. Finnish must be natural; unsure forms flagged `// FI?`.
- Controlled-substance content: structure literacy only, per `spec/00-overview.md`. Never add synthesis/dosage/acquisition info.
- Keep files small: no single source file > ~600 lines. Split by concern if needed (use next free number in the right range).
- Deterministic tests only (seeded RNG). No network in tests.
- Don't leave debug logging. `console.warn` only for the missing-key/term cases specified.

## File-number ranges (concatenation order)
`00–29` logic/core (before data) · `data/*` · `30–89` UI features/tabs · `90` boot. Existing assignments: 00 core, 01 i18n, 02 terms, 03 storage, 10 mol, 11 draw, 12 gen, 13 naming, 14 quiz, 28 app shell, 29 name-segments UI helper, 30 basics, 31 naming tab, 32 groups, 33 molecules, 34 sandbox, 35 quiz tab, 90 boot.

## If the environment limits you
- No pip/rdkit: T05 falls back to hand-authored coordinates (see T05).
- No headless browser: skip screenshots, rely on jsdom smoke tests.
- No `gh`/remote: commit locally, note in STATUS.md.
