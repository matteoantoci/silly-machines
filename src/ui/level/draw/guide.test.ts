import { beforeAll, describe, expect, test } from 'vitest';
import { openLevel, tapLevel, tickLevel, type LevelState } from '../../../model/level-state';
import { LEVELS } from '../../../model/levels';
import { startPhysics } from '../../../model/run';
import { GO, PLATE } from '../../../model/stage';
import { gapCentre, menuAt } from '../../../model/touch';
import { wayAlpha } from './guide';
import type { Level, Placement } from '../../../model/level';
import type { Part } from '../../../model/parts';

const STEP = 1 / 60;
const LONGEST = 30;
const SMOOTH = 0.06;

beforeAll(startPhysics);

const levelOf = (id: string): Level => {
  const level = LEVELS.find((each) => each.id === id);
  if (!level) {
    throw new Error(`There is no level "${id}".`);
  }
  return level;
};

interface Frame {
  readonly kind: LevelState['phase']['kind'];
  readonly alpha: number;
}

interface Played {
  readonly frames: readonly Frame[];
  readonly state: LevelState;
}

const play = (first: LevelState, from: number, last: Frame['kind']): Played => {
  let state = first;
  const frames: Frame[] = [];
  for (let now = from; frames.at(-1)?.kind !== last && now < from + LONGEST; now += STEP) {
    ({ state } = tickLevel(state, now));
    frames.push({ kind: state.phase.kind, alpha: wayAlpha(state, now) });
  }
  expect(state.phase.kind).toBe(last);
  return { frames, state };
};

const alphasIn = (frames: readonly Frame[], kind: Frame['kind']): readonly number[] =>
  frames.filter((frame) => frame.kind === kind).map(({ alpha }) => alpha);

const largestStep = (frames: readonly Frame[]): number =>
  Math.max(...frames.slice(1).map(({ alpha }, i) => Math.abs(alpha - (frames[i]?.alpha ?? alpha))));

const full = (id: string, placement: Placement): LevelState => openLevel(levelOf(id), placement);

const chooseInALesson = (part: Part): LevelState => {
  const level = levelOf('castle-1');
  const [gap] = level.gaps;
  if (!gap) {
    throw new Error('The lesson has no gap.');
  }
  const { top, plates } = menuAt(level, gap);
  const plate = plates.find((each) => each.part === part);
  const open = tapLevel(openLevel(level, []), gapCentre(gap), 1).state;
  return tapLevel(open, { x: (plate?.left ?? 0) + PLATE.size / 2, y: top + PLATE.size / 2 }, 1).state;
};

describe('the way', () => {
  test('is hidden while the machine runs, and leaves softly', () => {
    const [solution = []] = levelOf('castle-5').solutions;
    const { frames } = play(tapLevel(full('castle-5', solution), GO, 1).state, 1, 'ended');

    expect(
      alphasIn(frames, 'run')
        .slice(30)
        .every((alpha) => alpha === 0)
    ).toBe(true);
    expect(largestStep(frames)).toBeLessThan(SMOOTH);
  });

  test.each([
    { part: 'cushion', last: 'ended' },
    { part: 'cheese', last: 'build' },
  ] as const)('leaves once and softly when a lesson starts by itself with the $part', ({ part, last }) => {
    const { frames } = play(chooseInALesson(part), 1, last);

    expect(alphasIn(frames, 'run').every((alpha) => alpha === 0)).toBe(true);
    expect(largestStep(frames)).toBeLessThan(SMOOTH);
  });

  test('comes back when a machine stops too early', () => {
    const { frames } = play(chooseInALesson('cheese'), 1, 'build');

    expect(frames.at(-1)?.alpha).toBeGreaterThan(0.8);
  });

  test('stays hidden when a finished machine runs again', () => {
    const { state } = play(chooseInALesson('cushion'), 1, 'ended');
    const { frames } = play(tapLevel(state, GO, 60).state, 60, 'ended');

    expect(frames.every(({ alpha }) => alpha === 0)).toBe(true);
  });
});
