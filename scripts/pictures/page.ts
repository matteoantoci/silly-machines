import { openingSeconds, openLevel, showWish, type LevelState } from '../../src/model/level-state';
import { startRun } from '../../src/model/level-state/running';
import { LEVELS } from '../../src/model/levels';
import { startPhysics } from '../../src/model/run';
import { STAGE } from '../../src/model/stage';
import { loadArt } from '../../src/ui/art';
import { contextOf, createCanvas } from '../../src/ui/art/canvas';
import { createPainter } from '../../src/ui/level/draw/scene';
import { createSurface } from '../../src/ui/level/surface';
import { fitStage } from '../../src/ui/stage/fit';
import type { Level, Placement } from '../../src/model/level';
import type { Maker } from './maker';

const COLUMNS = 4;
const LABEL = 28;
const EMPTY = '-';

const levelOf = (id: string): Level => {
  const level = LEVELS.find((each) => each.id === id);
  if (!level) {
    throw new Error(`There is no level "${id}". The levels are: ${LEVELS.map((each) => each.id).join(', ')}`);
  }
  return level;
};

const nameOf = (placement: Placement): string => placement.map((part) => part ?? EMPTY).join(',');

const placementOf = ({ menu, gaps }: Level, text: string): Placement => {
  const names = text.split(',');
  if (names.length !== gaps.length) {
    throw new Error(`"${text}" needs ${gaps.length} parts. Write "-" for an empty gap.`);
  }
  return names.map((name) => {
    const part = menu.find((each) => each === name) ?? null;
    if (part === null && name !== EMPTY) {
      throw new Error(`"${name}" is not in the menu: ${menu.join(', ')}`);
    }
    return part;
  });
};

const placements: Maker['placements'] = (id) => {
  const { solutions, menu, gaps } = levelOf(id);
  const swaps = gaps.flatMap((_, gap) => [null, ...menu].map((part) => ({ gap, part })));
  const changes = solutions.flatMap((solution) => swaps.map(({ gap, part }) => solution.with(gap, part)));
  return [...new Set([...solutions, ...changes].map(nameOf))];
};

const film = async (id: string, text: string) => {
  const level = levelOf(id);
  const art = await loadArt(level);
  const canvas = createCanvas(0, 0);
  const surface = createSurface(canvas, art, createPainter(level, art.clip));
  surface.fit(fitStage(STAGE.width, STAGE.height));
  const state = startRun(openLevel(level, placementOf(level, text)), 0);
  return { canvas, state, draw: (at: number) => surface.draw(state, at) };
};

const opening: Maker['opening'] = async (id, every) => {
  const level = levelOf(id);
  const art = await loadArt(level);
  const canvas = createCanvas(0, 0);
  const surface = createSurface(canvas, art, createPainter(level, art.clip));
  surface.fit(fitStage(STAGE.width, STAGE.height));
  const state = showWish(openLevel(level, []), 0);
  const count = Math.floor(openingSeconds(level) / every) + 1;
  const paper = createCanvas(STAGE.width * COLUMNS, STAGE.height * Math.ceil(count / COLUMNS));
  for (let i = 0; i < count; i += 1) {
    surface.draw(state, i * every);
    contextOf(paper).drawImage(
      canvas,
      (i % COLUMNS) * STAGE.width,
      Math.floor(i / COLUMNS) * STAGE.height,
      STAGE.width,
      STAGE.height
    );
  }
  return paper.toDataURL('image/png');
};

const describe = ({ run }: LevelState, at: number, every: number): string => {
  const sounds = run.cues.filter((cue) => cue.at >= at && cue.at < at + every).map(({ sound }) => sound);
  const end = run.wonAt === null ? `stop at gap ${run.stoppedAt}` : `wins at ${run.wonAt.toFixed(2)} s`;
  return `${at.toFixed(2)} s   ${end}   ${sounds.join(' ')}`;
};

const sheet: Maker['sheet'] = async (id, text, every) => {
  const { canvas, state, draw } = await film(id, text);
  const count = Math.floor(state.run.seconds / every) + 1;
  const height = STAGE.height + LABEL;
  const paper = createCanvas(STAGE.width * COLUMNS, height * Math.ceil(count / COLUMNS));
  const context = contextOf(paper);
  Object.assign(context, { font: '20px system-ui', fillStyle: '#fff', imageSmoothingQuality: 'high' });
  for (let i = 0; i < count; i += 1) {
    const x = (i % COLUMNS) * STAGE.width;
    const y = Math.floor(i / COLUMNS) * height;
    draw(i * every);
    context.fillText(describe(state, i * every, every), x + 8, y + 21);
    context.drawImage(canvas, x, y + LABEL, STAGE.width, STAGE.height);
  }
  return paper.toDataURL('image/png');
};

const moment: Maker['moment'] = async (id, text, at) => {
  const { canvas, draw } = await film(id, text);
  draw(at);
  return canvas.toDataURL('image/png');
};

await startPhysics();
window.maker = { opening, placements, sheet, moment };
