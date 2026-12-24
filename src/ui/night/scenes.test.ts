import { describe, expect, test } from 'vitest';
import { ASLEEP, SLEEPY, STANDING } from '../professor/pose';
import { ASLEEP_AT, goodbyeAt, GOODBYE_CUES, GOODBYE_SECONDS, TO_BED_AT } from './goodbye-motion';
import { sunsetAt, SUNSET_SECONDS } from './sunset-motion';
import { WAKE_UP_CUES, WAKE_UP_SECONDS, WAKES_AT, wakeUpAt } from './wake-up-motion';

const FRAMES_PER_SECOND = 60;

const framesOf = <Frame>(sceneAt: (t: number) => Frame, seconds: number): readonly Frame[] =>
  Array.from({ length: Math.ceil(seconds * FRAMES_PER_SECOND) + 1 }, (_, i) =>
    sceneAt(Math.min(seconds, i / FRAMES_PER_SECOND))
  );

describe('the goodbye scene', () => {
  test('has the still picture of each join behind the clips', () => {
    expect(goodbyeAt(0)).toMatchObject({ pose: STANDING, isNight: false, lamps: [true, true] });
    expect(goodbyeAt(TO_BED_AT).pose).toBe(SLEEPY);
    expect(goodbyeAt(ASLEEP_AT)).toMatchObject({ pose: ASLEEP, breath: 0, lamps: [true, true] });
  });

  test('ends as the night title starts, and the lamps go off one after the other', () => {
    const frames = framesOf(goodbyeAt, GOODBYE_SECONDS);
    const lamps = frames.map((frame) => frame.lamps.filter(Boolean).length);

    expect([...new Set(lamps)]).toEqual([2, 1, 0]);
    expect(frames.at(-1)).toMatchObject({ pose: ASLEEP, breath: 1, isNight: true, lamps: [false, false] });
  });
});

describe('the wake-up scene', () => {
  test('starts as the night title ends, and his breath is out when the clip starts', () => {
    expect(wakeUpAt(0)).toMatchObject({ pose: ASLEEP, breath: 1, lamps: [false, false] });
    expect(wakeUpAt(WAKES_AT)).toMatchObject({ pose: ASLEEP, breath: 0 });
  });

  test('ends as the workshop starts', () => {
    expect(wakeUpAt(WAKE_UP_SECONDS)).toMatchObject({ pose: STANDING, lamps: [true, true] });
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
