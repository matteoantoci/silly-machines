# Silly Machines

A chain-reaction puzzle game for one child of 4 to 5 years, for an iPhone 12 in landscape.

- Current build: the spec `.scratch/silly-machines/spec.md`. It wins over `.scratch/ideas.md`, which holds the sources of the decisions.
- Lessons from all the kid games: `../kb/index.md`. Read it before you plan a feature or a tech choice. For a bug with no visible cause, grep `../kb/topics/` for the symptom.

## Agent skills

### Issue tracker

Issues and specs are local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Commands

- `pnpm check`: every check of the pre-commit hook.
- `pnpm smoke`: builds the game and plays it with taps in Chrome. `SMOKE_SHOTS=<folder>` keeps its pictures.
- `pnpm pictures castle-3`: pictures of the solutions and of each run with one other part, in `.scratch/pictures/`. `pnpm pictures` alone lists the options.

## Repository rules

- The repository can become public, and each push is permanent. Tracked files, history and commit messages hold no name of the child and no key.
- The HeyGen catalog sounds `tada.m4a` and `music.m4a` in `.scratch/` never enter git, also not under another name, because their licence for a game is not checked.
- A remote and each push need the parent's yes.
- `.scratch/` is git-ignored. Its one true copy is `/Users/mantoci/Personal/kid-games/silly-machines/.scratch/`. A checkout holds only a copy of it, so write ticket comments there.
