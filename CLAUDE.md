# Silly Machines

A chain-reaction puzzle game for one child of 4 to 5 years, for an iPhone 12 in landscape.

- Current build: the spec `.scratch/silly-machines/spec.md`. It wins over `.scratch/ideas.md`, which holds the sources of the decisions.
- Laws of the tools: `docs/laws.md`. Read it before you make or change a level or a tool. The parent decided them.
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
  - The steps run in groups at the same time, each in its own browser. `pnpm smoke <group>` runs one group, and `SMOKE_AT_ONCE=1` runs one after the other. `SMOKE_PART=2/4` runs the second of four parts, as each GitHub computer does.
  - To add a step, put it in the checks function of its group. A new group is one line in `GROUPS` in `scripts/smoke.ts`, longest first, and needs no other group before it.
  - The screen points of the steps are in `scripts/smoke-points.ts`. They come from the level data, so a new level needs only its number. `scripts/src-imports.ts` lets Node load the files of `src`.
- `pnpm splash`: makes the launch pictures again. The app icon is the painted picture `public/icon.png`, and the build makes every size from it. An installed app keeps its old icon until the parent adds it again.
- `pnpm pictures castle-3`: pictures of the solutions and of each run with one other part, in `.scratch/pictures/`. `pnpm pictures` alone lists the options.
- A push to `master` runs `pnpm check` and the four parts of `pnpm smoke` on five computers at the same time, then deploys the build of part 1 to GitHub Pages (`.github/workflows/deploy.yml`).

## Sounds and loops

- A sound: its file in `public/sounds/`, its loudness in `src/sound/cues.ts`, its source in `src/credits.json`.
- A loop: its file `public/music/<place>.m4a`, its loop points in `src/sound/loops.ts`, its source in `src/credits.json`. The file holds 0.5 s of the loop before its start and after its end, so that the join has no click.

## Stored data

These values are on the phone of the child and in save codes. A change deletes her progress without a message.

- Storage keys: `silly-machines:` with `progress`, `session`, `session-settings`, `music` and `sounds`.
- Part names and level ids: add new ones, never rename one.
- `VERSION` of a record (`src/model/progress.ts`, `src/model/session/stored.ts`, `src/shell/switches.ts`): a record with another version is dropped. Raise it only with code that reads the old version. A new field needs no new version when the reader has a default for it.
- Save code: the mark `silly-machines-` and the format `deflate`.
- `OFF` in `src/shell/switches.ts` compares text, so the keys of that record keep their order.

## On the iPhone

- A hold of 3 s on the sign in the workshop opens the parent check, and the answer opens the parent area. Its switch "Speed over the game" shows the speed readout until the app starts again. Low Power Mode limits the game to 30 frames per second.
- An update loads in the background. The game asks for it only in the workshop before a touch, else at the next open or on the way back to the workshop. When a touch comes between the request and the new version, the game still reloads: all state is stored, and old code on the new files would miss pictures.

## Repository rules

- The repository can become public, and each push is permanent. Tracked files, history and commit messages hold no name of the child and no key.
- The HeyGen catalog sounds `tada.m4a` and `music.m4a` in `.scratch/` never enter git, also not under another name, because their licence for a game is not checked.
- The parent gave a standing yes on 2026-12-23 for each push of this repository. Before each push, search the new commits for the name of the child, keys and the two HeyGen sounds.
- `.scratch/` is git-ignored. Its one true copy is `/Users/mantoci/Personal/kid-games/silly-machines/.scratch/`. A checkout holds only a copy of it, so write ticket comments there.
