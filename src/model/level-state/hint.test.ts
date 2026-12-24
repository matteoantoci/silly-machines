import { beforeAll, describe, expect, test } from 'vitest';
import { castle11 } from '../levels/castle-11';
import { startPhysics } from '../run';
import { hintNow, openLevel, showWish, tapLevel, tickLevel, type LevelState } from './index';
import type { Placement, Point } from '../level';

const GO = { x: 98, y: 308 };
const GAPS = [
  { x: 208, y: 206 },
  { x: 424, y: 202 },
  { x: 560, y: 304 },
] as const;
const PLATES = {
  first: { cheese: { x: 100, y: 300 } },
  second: { cheese: { x: 316, y: 300 }, fan: { x: 424, y: 300 }, cushion: { x: 532, y: 300 } },
  third: { fan: { x: 560, y: 200 } },
} as const;
const EMPTY_PLACE = { x: 700, y: 30 };
const DRAGON = { x: 750, y: 280 };
const SIDE_ZONE = { x: 20, y: 200 };
const NOTHING: Placement = [null, null, null];
const WRONG: Placement = ['cushion', 'fan', 'fan'];
const WIN: Placement = ['cushion', 'cheese', 'fan'];

beforeAll(startPhysics);

const tapAll = (state: LevelState, points: readonly Point[], now = 0): LevelState =>
  points.reduce((current, point) => tapLevel(current, point, now).state, state);

const pass = (state: LevelState, from: number, seconds: number): LevelState => {
  let current = state;
  for (let now = from; now <= from + seconds; now += 1 / 60) {
    current = tickLevel(current, now).state;
  }
  return current;
};

const afterRun = (placement: Placement): { state: LevelState; now: number } => {
  const running = tapAll(openLevel(castle11, placement), [GO]);
  const now = running.run.seconds + 1.1;
  return { state: pass(running, 0, now), now };
};

const opened = (placement: Placement): LevelState => showWish(openLevel(castle11, placement), 0);

const pulsing = (state: LevelState, now: number): string | null => {
  const hint = hintNow(state, now);
  return hint?.kind === 'gap' ? `gap ${hint.gap}` : (hint?.kind ?? null);
};

describe('the hint of the next step', () => {
  test('shows the first empty gap at once, and the next one after she fills it', () => {
    const empty = openLevel(castle11, NOTHING);
    const filled = tapAll(empty, [GAPS[0], PLATES.first.cheese]);

    expect(pulsing(empty, 0)).toBe('gap 0');
    expect(filled.placement).toEqual(['cheese', null, null]);
    expect(pulsing(filled, 0)).toBe('gap 1');
  });

  test('stays after a tap on an empty place', () => {
    expect(pulsing(tapAll(openLevel(castle11, NOTHING), [EMPTY_PLACE], 9), 9)).toBe('gap 0');
  });

  test('stays away while a menu is open', () => {
    const open = tapAll(openLevel(castle11, NOTHING), [GAPS[1]]);

    expect(pulsing(open, 20)).toBeNull();
  });

  test('shows go for a machine that already won', () => {
    const { state, now } = afterRun(WIN);
    const closed = tapAll(pass(tapAll(state, [GAPS[0]], now), now, 0.6), [EMPTY_PLACE], now + 1);

    expect(pulsing(state, now + 20)).toBeNull();
    expect(pulsing(closed, now + 2)).toBeNull();
    expect(pulsing(closed, now + 9)).toBe('go');
  });
});

describe('go', () => {
  test('pulses at once when the last gap is filled', () => {
    const almost = openLevel(castle11, ['cushion', 'cheese', null]);

    expect(pulsing(almost, 1)).toBe('gap 2');
    expect(pulsing(tapAll(almost, [GAPS[2], PLATES.third.fan], 1), 1)).toBe('go');
  });

  test('does not pulse while the machine runs', () => {
    expect(pulsing(tapAll(openLevel(castle11, WIN), [GO]), 0.5)).toBeNull();
  });
});

describe('the stop', () => {
  test('is the only pulse after its menu opens and closes, also after a long quiet time', () => {
    const { state, now } = afterRun(WRONG);
    const open = tapAll(state, [GAPS[1]], now);
    const closed = tapAll(open, [EMPTY_PLACE], now + 1);

    expect([pulsing(state, now), pulsing(open, now), pulsing(closed, now + 1), pulsing(closed, now + 30)]).toEqual([
      'gap 1',
      'gap 1',
      'gap 1',
      'gap 1',
    ]);
  });

  test('goes before an earlier empty gap and before a changed machine', () => {
    const { state, now } = afterRun(['cushion', 'fan', null]);
    const filled = tapAll(state, [GAPS[2], PLATES.third.fan], now);

    expect(pulsing(state, now + 30)).toBe('gap 1');
    expect(pulsing(filled, now)).toBe('gap 1');
  });

  test('gives way to go when its part changes in a full machine', () => {
    const { state, now } = afterRun(WRONG);

    expect(pulsing(tapAll(state, [GAPS[1], PLATES.second.cushion], now), now)).toBe('go');
  });

  test('comes back when she puts the failed part back, so go never pulses for the failed machine', () => {
    const { state, now } = afterRun(WRONG);
    const back = tapAll(state, [GAPS[1], PLATES.second.cushion, GAPS[1], PLATES.second.fan], now);

    expect(back.placement).toEqual(WRONG);
    expect([pulsing(back, now), pulsing(back, now + 30)]).toEqual(['gap 1', 'gap 1']);
  });
});

describe('the opening scene', () => {
  test('ends by itself after the way is complete, and the first gap pulses at once', () => {
    const during = pass(opened(NOTHING), 0, 5.4);
    const after = pass(during, 5.4, 0.3);

    expect(during.phase.kind).toBe('opening');
    expect(after.phase.kind).toBe('build');
    expect(pulsing(after, 5.7)).toBe('gap 0');
  });

  test.each([
    ['go', GO],
    ['a gap', GAPS[0]],
    ['the character', DRAGON],
    ['an empty place', EMPTY_PLACE],
  ])('a tap on %s only skips it', (_, point) => {
    const { state, cues } = tapLevel(opened(WIN), point, 1);

    expect(state.phase.kind).toBe('build');
    expect(state.menu).toBeNull();
    expect(state.placement).toEqual(WIN);
    expect(cues).toEqual([]);
  });

  test('goes on when a hand rests in a no-touch zone', () => {
    expect(tapAll(opened(NOTHING), [SIDE_ZONE], 1).phase.kind).toBe('opening');
  });

  test('shows no hint', () => {
    expect(pulsing(opened(WIN), 1)).toBeNull();
  });

  test('plays again after a tap on the character, and the stop still pulses after it', () => {
    const { state, now } = afterRun(WRONG);
    const again = tapAll(state, [DRAGON], now);

    expect(again.phase.kind).toBe('opening');
    expect(pulsing(pass(again, now, 5.7), now + 5.7)).toBe('gap 1');
  });

  test('does not play when she taps the character in a run or after the ending', () => {
    const running = tapAll(openLevel(castle11, WIN), [GO]);
    const { state, now } = afterRun(WIN);

    expect(tapAll(running, [DRAGON], 0.5).phase.kind).toBe('run');
    expect(tapAll(state, [DRAGON], now).phase.kind).toBe('ended');
  });
});
