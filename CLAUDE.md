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
- `pnpm smoke`: builds the game and plays it with taps in Chrome. `SMOKE_SHOTS=<folder>` keeps its pictures. Each page of the smoke run starts at 10:00 (`scripts/page-clock.ts`), so the stop time never stops a step.
  - The steps run in groups at the same time, each in its own browser. `pnpm smoke <group>` runs one group, and `SMOKE_AT_ONCE=1` runs one after the other.
  - To add a step, put it in the checks function of its group. A new group is one line in `GROUPS` in `scripts/smoke.ts`, longest first, and needs no other group before it.
- `pnpm icon`: makes the app icon and the launch pictures again from the dragon. An installed app keeps its old icon until the parent adds it again.
- `pnpm pictures castle-3`: pictures of the solutions and of each run with one other part, in `.scratch/pictures/`. `pnpm pictures` alone lists the options.
- A push to `master` runs `pnpm check` and `pnpm smoke`, then deploys the tested build to GitHub Pages (`.github/workflows/deploy.yml`).

## Sounds and loops

- A sound: its file in `public/sounds/`, its loudness in `src/sound/cues.ts`, its source in `src/credits.json`.
- A loop: its file `public/music/<place>.m4a`, its loop points in `src/sound/loops.ts`, its source in `src/credits.json`. The file holds 0.5 s of the loop before its start and after its end, so that the join has no click.

## On the iPhone

- A hold of 3 s on the sign in the workshop opens the parent check, and the answer opens the parent area. Its switch "Speed over the game" shows the speed readout until the app starts again. Low Power Mode limits the game to 30 frames per second.
- An update loads in the background and applies only in the workshop before a touch. When the child touches at once, the next open or the way back to the workshop applies it.

## Repository rules

- The repository can become public, and each push is permanent. Tracked files, history and commit messages hold no name of the child and no key.
- The HeyGen catalog sounds `tada.m4a` and `music.m4a` in `.scratch/` never enter git, also not under another name, because their licence for a game is not checked.
- The parent gave a standing yes on 2026-12-23 for each push of this repository. Before each push, search the new commits for the name of the child, keys and the two HeyGen sounds.
- `.scratch/` is git-ignored. Its one true copy is `/Users/mantoci/Personal/kid-games/silly-machines/.scratch/`. A checkout holds only a copy of it, so write ticket comments there.
