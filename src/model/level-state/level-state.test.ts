import { beforeAll, describe, expect, test } from 'vitest';
import { castle11 } from '../levels/castle-11';
import { startPhysics } from '../run';
import { hasWon, openLevel, positionsNow, tapLevel, tickLevel, type LevelState } from './index';
import type { Placement, Point } from '../level';

const GO = { x: 98, y: 308 };
const GAPS = [
  { x: 208, y: 206 },
  { x: 424, y: 202 },
  { x: 560, y: 304 },
] as const;
const CORNER = { x: 700, y: 30 };
const WIN: Placement = ['cushion', 'cheese', 'fan'];

beforeAll(startPhysics);

const tapAll = (state: LevelState, points: readonly Point[], now = 0): LevelState =>
  points.reduce((current, point) => tapLevel(current, point, now).state, state);

const pass = (state: LevelState, from: number, seconds: number) => {
  const sounds: string[] = [];
  let current = state;
  for (let now = from; now <= from + seconds; now += 1 / 60) {
    const step = tickLevel(current, now);
    sounds.push(...step.cues.map(({ sound }) => sound));
    current = step.state;
  }
  return { state: current, sounds };
};

const started = (placement: Placement): LevelState => tapAll(openLevel(castle11, placement), [GO]);

describe('building', () => {
  test('two taps put a part in a gap, and two more change it', () => {
    const empty = openLevel(castle11, [null, null, null]);
    const withCheese = tapAll(empty, [GAPS[0], { x: 100, y: 300 }]);

    expect(withCheese.placement).toEqual(['cheese', null, null]);
    expect(withCheese.menu).toBeNull();
    expect(tapAll(withCheese, [GAPS[0], { x: 316, y: 300 }]).placement).toEqual(['cushion', null, null]);
  });

  test('a part pops in the menu and bonks into its gap a moment later', () => {
    const open = tapAll(openLevel(castle11, [null, null, null]), [GAPS[0]]);
    const { cues } = tapLevel(open, { x: 100, y: 300 }, 0);

    expect(cues.map(({ sound }) => sound)).toEqual(['tap', 'place']);
    expect(cues[0]!.delay).toBeUndefined();
    expect(cues[1]!.delay).toBeGreaterThan(0);
  });

  test('a part that changes gives the run of the new placement before go', () => {
    const almost = openLevel(castle11, ['cushion', 'cheese', null]);

    expect(almost.run.stoppedAt).toBe(2);
    expect(tapAll(almost, [GAPS[2], { x: 560, y: 200 }]).run.stoppedAt).toBeNull();
  });

  test.each([
    ['an empty place', CORNER],
    ['its own gap', GAPS[2]],
    ['another gap', GAPS[0]],
    ['the hidden green button', GO],
  ])('a tap on %s only closes the menu', (_, point) => {
    const open = tapAll(openLevel(castle11, [null, null, null]), [GAPS[2]]);
    const { state } = tapLevel(open, point, 1);

    expect(open.menu?.gap).toBe(2);
    expect(state).toEqual({ ...open, menu: null, quietSince: 1 });
  });

  test('a tap in a no-touch zone does nothing', () => {
    const state = openLevel(castle11, [null, null, null]);

    expect(tapLevel(state, { x: 45, y: 308 }, 0).state).toBe(state);
    expect(tapLevel(state, { x: 98, y: 358 }, 0).state).toBe(state);
    expect(tapLevel(state, { x: 560, y: 357 }, 0).state).toBe(state);
  });

  test('a tap in a no-touch zone leaves an open menu open', () => {
    const open = tapAll(openLevel(castle11, [null, null, null]), [GAPS[2]]);

    expect(tapLevel(open, { x: 45, y: 200 }, 1).state).toBe(open);
    expect(tapLevel(open, { x: 799, y: 200 }, 1).state).toBe(open);
    expect(tapLevel(open, { x: 560, y: 357 }, 1).state).toBe(open);
  });
});

describe('a failed run', () => {
  test('goes back to the start by itself, keeps the parts and shows the stop', () => {
    const running = started(['cushion', 'fan', null]);
    const { state } = pass(running, 0, running.run.seconds + 1.1);

    expect(state.phase.kind).toBe('build');
    expect(state.stop).toBe(1);
    expect(state.placement).toEqual(['cushion', 'fan', null]);
    expect(positionsNow(state, 0)).toEqual(state.run.positionsAt(0));
  });

  test('ignores every tap while the machine moves', () => {
    const running = started([null, null, null]);

    expect(tapLevel(running, GAPS[0], 0.5).state).toBe(running);
    expect(tapLevel(running, GO, 0.5).state).toBe(running);
  });

  test('keeps the stop until its own part changes', () => {
    const running = started(['cushion', 'fan', null]);
    const { state } = pass(running, 0, running.run.seconds + 1.1);
    const otherGap = tapAll(state, [GAPS[2], { x: 560, y: 200 }]);

    expect(tapAll(state, [GAPS[1], CORNER]).stop).toBe(1);
    expect(otherGap.stop).toBe(1);
    expect(tapAll(otherGap, [GAPS[1], { x: 316, y: 300 }]).stop).toBeNull();
  });
});

describe('the correct run', () => {
  test('is won when the wish arrives, before the ending is over', () => {
    const running = started(WIN);
    const { wonAt, seconds } = running.run;

    expect(hasWon(running, wonAt! - 0.1)).toBe(false);
    expect(hasWon(running, wonAt! + 0.1)).toBe(true);
    expect(seconds).toBeGreaterThan(wonAt! + 1);
    expect(hasWon(started(['cushion', 'fan', null]), 100)).toBe(false);
    expect(hasWon(openLevel(castle11, WIN), 100)).toBe(false);
  });

  test('gives each sound once and rests after the ending', () => {
    const running = started(WIN);
    const { state, sounds } = pass(running, 0, running.run.seconds + 3);

    expect(state.phase.kind).toBe('ended');
    expect(state.stop).toBeNull();
    expect(sounds).toEqual(running.run.cues.map(({ sound }) => sound));
  });

  test('plays again after go, from the start of the machine', () => {
    const running = started(WIN);
    const end = running.run.seconds + 0.1;
    const { state } = pass(running, 0, end);
    const again = pass(tapAll(state, [GO], end), end, 0.6).state;

    expect(again.phase.kind).toBe('run');
    expect(positionsNow(again, end + 0.55)['ball']!.x).toBeLessThan(90);
  });

  test('lets her change a part after the ending', () => {
    const running = started(WIN);
    const end = running.run.seconds + 0.1;
    const { state } = pass(running, 0, end);
    const open = tapAll(state, [GAPS[0]], end);

    expect(open.menu?.gap).toBe(0);
    expect(pass(open, end, 0.6).state.phase.kind).toBe('build');
  });
});

const endLastLevel = (): { state: LevelState; now: number } => {
  const running = tapAll(openLevel(castle11, WIN, true), [GO]);
  const now = running.run.seconds + 0.1;
  return { state: pass(running, 0, now).state, now };
};

describe('the last level', () => {
  test('takes no tap on the machine after its ending', () => {
    const { state, now } = endLastLevel();

    expect(state.phase.kind).toBe('ended');
    expect(tapAll(state, [GO, GAPS[0], GAPS[2]], now)).toBe(state);
  });

  test('can run again after a failed run', () => {
    const running = tapAll(openLevel(castle11, ['cushion', 'fan', null], true), [GO]);
    const { state } = pass(running, 0, running.run.seconds + 1.1);

    expect(tapAll(state, [GO], running.run.seconds + 2).phase.kind).toBe('run');
  });
});
