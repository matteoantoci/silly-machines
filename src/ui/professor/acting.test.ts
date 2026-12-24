import { describe, expect, test } from 'vitest';
import { PROFESSOR_CLIPS } from '../look/professor';
import { actUntil, pointAt, SECONDS_UNTIL_HE_POINTS, stepOf, WAITING, type Loaded, type Step } from './acting';

const FRAMES_PER_SECOND = 60;
const LONGEST_REACTION = 0.3;
const ARM_REACHES = 95;
const LARGEST_RUSH = 4;
const LAST = { hello: PROFESSOR_CLIPS.hello.frames.length - 1, idle: PROFESSOR_CLIPS.idle.frames.length - 1 } as const;
const TAPS_IN_HELLO_AND_IDLE = Array.from({ length: 280 }, (_, i) => 0.01 + i * 0.03);

const CLOSE_POSES: ReadonlySet<string> = new Set([
  'hello 0 to hello 37',
  'hello 3 to hello 16',
  'hello 9 to hello 16',
  'hello 10 to hello 16',
  'hello 11 to hello 16',
  'hello 33 to hello 29',
]);

type LoadedAt = (t: number) => Loaded;

const allLoaded: LoadedAt = () => ({ hello: true, idle: true });
const onlyIdle: LoadedAt = () => ({ hello: false, idle: true });
const helloLoadsLate: LoadedAt = (t) => ({ hello: t >= 1.5, idle: false });

interface Shown {
  readonly t: number;
  readonly step: Step | null;
}

const watch = (seconds: number, taps: readonly number[] = [], loadedAt = allLoaded): readonly Shown[] => {
  let acting = WAITING;
  let before = 0;
  return Array.from({ length: Math.ceil(seconds * FRAMES_PER_SECOND) + 1 }, (_, i) => {
    const t = i / FRAMES_PER_SECOND;
    if (taps.some((tap) => tap > before && tap <= t)) {
      acting = pointAt(acting, before, loadedAt(before));
    }
    acting = actUntil(acting, t, loadedAt(t));
    before = t;
    return { t, step: stepOf(acting) };
  });
};

const isPointing = ({ step }: Shown): boolean => {
  const { cells, frames, pixelsPerPoint } = PROFESSOR_CLIPS.hello;
  const cell = step?.clip === 'hello' ? cells[frames[step.frame]?.cell ?? 0] : undefined;
  return cell !== undefined && cell.left + cell.width / pixelsPerPoint > ARM_REACHES;
};

const startsOf = (shown: readonly Shown[], clip: Step['clip']): readonly number[] =>
  shown
    .filter(({ step }, i) => step?.clip === clip && step.frame === 0 && shown[i - 1]?.step !== step)
    .map(({ t }) => t);

const isStill = ({ clip, frame }: Step): boolean => frame === 0 || frame === LAST[clip];

const isAtRest = (step: Step): boolean =>
  isStill(step) || (step.clip === 'idle' && (step.frame <= 4 || step.frame === 19 || step.frame >= 47));

const nameOf = ({ clip, frame }: Step): string => `${clip} ${frame}`;

const isSmooth = (before: Step, after: Step): boolean => {
  if (isAtRest(before) && (isStill(after) || nameOf(after) === `hello ${LAST.hello - 1}`)) {
    return true;
  }
  const farthest = before.clip === 'idle' ? LARGEST_RUSH : 1;
  return before.clip === after.clip && Math.abs(after.frame - before.frame) <= farthest;
};

const jumpsOf = (shown: readonly Shown[]): readonly string[] =>
  shown.flatMap(({ step }, i) => {
    const before = shown[i - 1]?.step;
    const change = before && step && !isSmooth(before, step) ? `${nameOf(before)} to ${nameOf(step)}` : '';
    return change === '' || CLOSE_POSES.has(change) ? [] : [change];
  });

const reactionOf = (tap: number): number =>
  (watch(tap + 2, [tap]).find((shown) => shown.t >= tap && isPointing(shown))?.t ?? Number.POSITIVE_INFINITY) - tap;

const pointsOf = (shown: readonly Shown[]): readonly number[] => {
  const changes = shown.filter((each, i) => isPointing(each) !== isPointing(shown[i - 1] ?? { t: 0, step: null }));
  return changes.flatMap((start, i) => {
    const end = changes[i + 1];
    return isPointing(start) && end ? [end.t - start.t] : [];
  });
};

const longestRestOf = (shown: readonly Shown[]): number => {
  const pointing = shown.filter(isPointing).map(({ t }) => t);
  return Math.max(...pointing.map((t, i) => t - (pointing[i - 1] ?? t)));
};

describe('with no touch', () => {
  const shown = watch(60);
  const hellos = startsOf(shown, 'hello');

  test('he plays hello at once, then the idle, and hello again after about 20 s', () => {
    expect(hellos[0]).toBe(0);
    expect(startsOf(shown, 'idle')[0]).toBeCloseTo(2.6, 1);
    expect(hellos[1]).toBeGreaterThan(16);
    expect(hellos[1]).toBeLessThan(24);
    expect(hellos.length).toBeGreaterThan(2);
  });

  test('he points at the moment that the door waits for', () => {
    expect(shown.find(isPointing)?.t).toBeCloseTo(SECONDS_UNTIL_HE_POINTS, 1);
  });

  test('his pose never jumps, also from clip to clip', () => {
    expect(jumpsOf(shown)).toEqual([]);
  });
});

describe('while a clip is missing', () => {
  test('he stands still, and hello starts with its first frame when it is there', () => {
    const shown = watch(5, [], helloLoadsLate);

    expect(shown.find(({ step }) => step !== null)).toMatchObject({ t: 1.5, step: { clip: 'hello', frame: 0 } });
    expect(shown.at(-1)?.step).toBeNull();
  });

  test('he idles when hello cannot load, and a tap changes nothing', () => {
    const shown = watch(30, [7], onlyIdle);

    expect(startsOf(shown, 'idle').length).toBeGreaterThan(3);
    expect(shown).toEqual(watch(30, [], onlyIdle));
  });
});

describe('a tap beside the door', () => {
  test('makes him point at once, whatever he does', () => {
    expect(TAPS_IN_HELLO_AND_IDLE.filter((tap) => reactionOf(tap) > LONGEST_REACTION)).toEqual([]);
  });

  test('gives no jump in his pose, whatever he does', () => {
    expect(TAPS_IN_HELLO_AND_IDLE.flatMap((tap) => jumpsOf(watch(tap + 2, [tap])))).toEqual([]);
  });

  test('puts off the next hello', () => {
    const tap = 15;
    const again = startsOf(watch(45, [tap]), 'hello')[1];

    expect(again).toBeGreaterThan(tap + 16);
    expect(again).toBeLessThan(tap + 24);
  });
});

test.each([0.05, 0.11, 0.17, 0.3, 0.45])('taps every %f s keep him pointing at his own pace', (pause) => {
  const taps = Array.from({ length: Math.floor(5 / pause) }, (_, i) => 6 + i * pause);
  const shown = watch(14, taps);
  const during = shown.slice(6 * FRAMES_PER_SECOND, 11 * FRAMES_PER_SECOND);

  expect(jumpsOf(shown)).toEqual([]);
  expect(Math.min(...pointsOf(shown))).toBeGreaterThan(0.1);
  expect(longestRestOf(during)).toBeLessThan(LONGEST_REACTION);
  expect(shown.at(-1)?.step?.clip).toBe('idle');
});
