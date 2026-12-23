import { describe, expect, test } from 'vitest';
import { ASLEEP, STANDING, WORN, type ProfessorPose } from '../professor/pose';
import { goodbyeAt, GOODBYE_CUES, GOODBYE_SECONDS } from './goodbye-motion';
import { sunsetAt, SUNSET_SECONDS } from './sunset-motion';
import { WAKE_UP_CUES, WAKE_UP_SECONDS, wakeUpAt } from './wake-up-motion';

const FRAMES_PER_SECOND = 60;
const FASTEST = { move: 9, turn: 9, lids: 0.35 } as const;

const framesOf = <Frame>(sceneAt: (t: number) => Frame, seconds: number): readonly Frame[] =>
  Array.from({ length: Math.ceil(seconds * FRAMES_PER_SECOND) + 1 }, (_, i) =>
    sceneAt(Math.min(seconds, i / FRAMES_PER_SECOND))
  );

const rounded = (scene: unknown): unknown =>
  JSON.parse(
    JSON.stringify(scene, (_, value: unknown) => (typeof value === 'number' ? Number(value.toFixed(2)) : value))
  );

const isFastAsleep = ({ lids, tuck }: ProfessorPose): boolean => lids === 1 && tuck === 1;

const isWorn = ({ cap }: ProfessorPose): boolean => cap === WORN;

const paceOf = (poses: readonly ProfessorPose[]): readonly number[] =>
  poses.flatMap((pose, i) => {
    const before = poses[i - 1] ?? pose;
    const moved = Math.hypot(pose.at.x - before.at.x, pose.at.y - before.at.y);
    const turned = Math.abs(pose.turn - before.turn);
    const blinked = Math.abs(pose.lids - before.lids);
    return [moved / FASTEST.move, turned / FASTEST.turn, blinked / FASTEST.lids];
  });

describe('the goodbye scene', () => {
  const frames = framesOf(goodbyeAt, GOODBYE_SECONDS);
  const poses = frames.map(({ pose }) => pose);

  test('shows the yawn, then the night cap, then the bed, and the lamps go off last', () => {
    const steps = [
      poses.findIndex(({ yawn }) => yawn === 1),
      poses.findIndex(isWorn),
      poses.findIndex(({ tuck }) => tuck === 1),
      frames.findIndex(({ lamps }) => lamps.includes(false)),
      frames.findIndex(({ lamps }) => !lamps.includes(true)),
      poses.findIndex(isFastAsleep),
    ];

    expect(steps[0]).toBeGreaterThan(0);
    expect(steps).toEqual(steps.toSorted((one, other) => one - other));
    expect(new Set(steps).size).toBe(steps.length);
  });

  test('starts by day and ends as the night title starts', () => {
    expect(rounded(frames[0])).toMatchObject({
      isNight: false,
      lamps: [true, true],
      pose: { at: STANDING.at, cap: null },
    });
    expect(rounded(frames.at(-1))).toMatchObject({ isNight: true, lamps: [false, false], pose: ASLEEP });
  });

  test('has no jump', () => {
    expect(Math.max(...paceOf(poses))).toBeLessThan(1);
  });
});

describe('the wake-up scene', () => {
  const frames = framesOf(wakeUpAt, WAKE_UP_SECONDS);
  const poses = frames.map(({ pose }) => pose);

  test('starts as the night title ends, and ends as the workshop starts', () => {
    expect(rounded(frames[0])).toMatchObject({ lamps: [false, false], pose: ASLEEP });
    expect(rounded(frames.at(-1))).toMatchObject({
      lamps: [true, true],
      pose: { ...STANDING, focus: expect.anything() },
    });
  });

  test('opens his eyes before he leaves the bed', () => {
    const awake = poses.findIndex(({ lids }) => lids < 0.5);

    expect(awake).toBeGreaterThan(0);
    expect(poses.findIndex(({ tuck }) => tuck < 1)).toBeGreaterThan(awake);
  });

  test('has no jump', () => {
    expect(Math.max(...paceOf(poses))).toBeLessThan(1);
  });
});

test('the sunset has heavy lids from its start to its end', () => {
  const lids = framesOf(sunsetAt, SUNSET_SECONDS).map(({ pose }) => pose.lids);

  expect(Math.min(...lids)).toBeGreaterThan(0.25);
  expect(Math.max(...lids)).toBeLessThan(1);
});

test.each([
  ['goodbye', GOODBYE_CUES, GOODBYE_SECONDS],
  ['wake-up', WAKE_UP_CUES, WAKE_UP_SECONDS],
])('every sound of the %s plays before the scene ends', (_, cues, seconds) => {
  const times = cues.map(({ at }) => at);

  expect(Math.min(...times)).toBeGreaterThan(0);
  expect(Math.max(...times)).toBeLessThan(seconds - 0.5);
});
