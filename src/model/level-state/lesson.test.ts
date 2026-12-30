import { beforeAll, describe, expect, test } from 'vitest';
import { LEVELS } from '../levels';
import { castle11 } from '../levels/castle-11';
import { startPhysics } from '../run';
import { GO } from '../stage';
import { gapCentre, menuAt } from '../touch';
import { canGo, hintNow, openLevel, positionsNow, tapLevel, tickLevel, type LevelState } from './index';
import type { LevelId, Level, Point } from '../level';
import type { Part } from '../parts';

const PLATE_MIDDLE = 48;
const LESSONS = LEVELS.filter(({ lesson }) => lesson);

beforeAll(startPhysics);

const gapOf = ({ gaps }: Level): Point => gapCentre(gaps[0]!);

const plateOf = (level: Level, part: Part): Point => {
  const { top, plates } = menuAt(level, level.gaps[0]!);
  return { x: plates.find((plate) => plate.part === part)!.left + PLATE_MIDDLE, y: top + PLATE_MIDDLE };
};

const choose = (state: LevelState, part: Part, now: number): LevelState =>
  [gapOf(state.level), plateOf(state.level, part)].reduce(
    (current, point) => tapLevel(current, point, now).state,
    state
  );

const pass = (state: LevelState, from: number, seconds: number): LevelState => {
  let current = state;
  for (let now = from; now <= from + seconds; now += 1 / 60) {
    current = tickLevel(current, now).state;
  }
  return current;
};

test('the Castle starts with four lessons, and each one teaches another part', () => {
  expect(LESSONS.map(({ id }) => id)).toEqual(['castle-1', 'castle-2', 'castle-3', 'castle-4']);
  expect(LESSONS.map(({ lesson }) => lesson?.teaches)).toEqual(['cushion', 'boot', 'fan', 'cheese']);
  expect(LESSONS.map(({ solutions }) => solutions)).toEqual([[['cushion']], [['boot']], [['fan']], [['cheese']]]);
});

describe.each(LESSONS)('the lesson $id', (level) => {
  const right = level.solutions[0]![0]!;
  const wrong = level.menu.find((part) => part !== right)!;

  test('starts the machine by itself after she chooses a part', () => {
    const chosen = choose(openLevel(level, []), right, 1);

    expect(chosen.placement).toEqual([right]);
    expect(chosen.phase.kind).toBe('reset');
    expect(positionsNow(chosen, 1.2)).toEqual(chosen.start);
    expect(pass(chosen, 1, 0.6).phase.kind).toBe('run');
    expect(pass(chosen, 1, chosen.run.seconds + 1).phase.kind).toBe('ended');
  });

  test('tries the same wrong part again when she chooses it again', () => {
    const chosen = choose(openLevel(level, []), wrong, 0);
    const end = chosen.run.seconds + 2;
    const failed = pass(chosen, 0, end);

    expect(failed.phase.kind).toBe('build');
    expect(hintNow(failed, end)?.kind).toBe('gap');
    expect(pass(choose(failed, wrong, end), end, 0.6).phase.kind).toBe('run');
  });

  test('has the green button only to play a correct machine again', () => {
    const empty = openLevel(level, []);
    const chosen = choose(empty, right, 0);
    const end = chosen.run.seconds + 1;
    const won = pass(chosen, 0, end);
    const failed = pass(choose(empty, wrong, 0), 0, 20);

    expect([empty, chosen, failed, won].map(canGo)).toEqual([false, false, false, true]);
    expect(tapLevel(empty, GO, 0).state.phase.kind).toBe('build');
    expect(pass(tapLevel(won, GO, end).state, end, 0.6).phase.kind).toBe('run');
  });
});

const LONGEST_WAY_BACK = 180;
const TURNS_AROUND: ReadonlyMap<LevelId, number> = new Map([
  ['castle-15', 210],
  ['castle-24', 260],
]);

const longestWayBack = ({ id }: Level): number => TURNS_AROUND.get(id) ?? LONGEST_WAY_BACK;

describe.each(LEVELS)('the way of $id', (level) => {
  test('goes from the ball over the gaps to the character, with no hole', () => {
    const { way } = openLevel(level, []);
    const ball = openLevel(level, []).start['ball']!;
    const steps = way.slice(1).map((point, i) => Math.hypot(point.x - way[i]!.x, point.y - way[i]!.y));
    const farthest = Math.max(
      ...level.gaps.map(gapCentre).map((gap) => Math.min(...way.map(({ x, y }) => Math.hypot(x - gap.x, y - gap.y))))
    );

    expect(Math.hypot(way[0]!.x - ball.x, way[0]!.y - ball.y)).toBeLessThan(10);
    expect(farthest).toBeLessThan(85);
    expect(way.at(-1)!.x).toBeGreaterThan(600);
    expect(Math.max(...steps)).toBeLessThan(31);
  });

  test('goes only forward to the next thing that moves, and never follows a ball that did its job', () => {
    const { way } = openLevel(level, []);
    const back = Math.max(...way.map(({ x }, i) => Math.max(...way.slice(0, i + 1).map((each) => each.x)) - x));

    expect(back).toBeLessThan(longestWayBack(level));
  });
});

test('a level after the lessons keeps the green button', () => {
  expect(canGo(openLevel(castle11, []))).toBe(true);
});
