# KICKOFF — how to run this

Put this whole folder at the root of an empty GitHub repo (commit as-is, default branch), then start a Claude cloud session connected to that repo and paste ONE of the prompts below.

## Prompt A — single session, orchestrated (recommended)
```
Build the project in this repo end to end, unattended. Read CLAUDE.md and tasks/README.md first, nothing else.
You are the orchestrator: for each task T00..T22 in dependency order (T18 last) (tasks/README.md), spawn a fresh subagent (general-purpose, one at a time unless the README marks tasks parallel-safe) with this prompt:
"Do task tasks/<ID>-*.md in this repo. Follow CLAUDE.md exactly. Report in <= 8 lines."
Do not read ticket or spec files yourself beyond README/STATUS — keep your own context small. After each subagent returns, check STATUS.md shows the task done and `git log` has its commit; if not, re-run it once with the failure details. Never ask me questions. When T18 is done, tell me where dist/chem-tutor.html and the PR are.
```

## Prompt B — one session per task (if subagents are unavailable)
Start a fresh session per task with:
```
Do task tasks/T00-scaffold.md (replace with next id). Read CLAUDE.md first and follow it exactly. Never ask me questions.
```
Order: see `tasks/README.md`.

## After it's built
Open `dist/chem-tutor.html` (committed on branch `build/initial`, PR to default branch). Then ask for changes incrementally; each change should touch one module + its UI-string data file.
