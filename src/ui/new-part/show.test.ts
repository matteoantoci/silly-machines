import { describe, expect, test } from 'vitest';
import { PARTS, type Part } from '../../model/parts';
import { JOBS } from '../level/draw/job';
import { showAt, showSeconds } from './show';

const LONGEST_SHOW = 4;
const FRAMES_PER_SECOND = 60;

const ALL_PARTS = Object.keys(PARTS) as Part[];

const framesOf = (part: Part) =>
  Array.from({ length: Math.ceil(showSeconds(part) * FRAMES_PER_SECOND) }, (_, i) =>
    showAt(part, i / FRAMES_PER_SECOND)
  );

describe.each(ALL_PARTS)('the new-part scene of the %s', (part) => {
  test('takes at most 4 s', () => {
    expect(showSeconds(part)).toBeLessThanOrEqual(LONGEST_SHOW);
  });

  test('shows the whole job, and only once', () => {
    const times = framesOf(part)
      .map(({ job }) => job)
      .filter((job) => job !== null);
    const { from, until } = JOBS[part].show;

    expect(times[0]).toBeCloseTo(from, 1);
    expect(times.at(-1)).toBeCloseTo(until, 1);
    expect(times).toEqual(times.toSorted((one, other) => one - other));
  });

  test('pulls the part out of the pocket before the job starts', () => {
    const frames = framesOf(part);
    const first = frames.findIndex(({ inHand }) => inHand !== null);
    const start = frames.findIndex(({ job }) => job !== null);

    expect(first).toBeGreaterThan(0);
    expect(frames[first]?.arm.isInPocket).toBe(true);
    expect(start).toBeGreaterThan(first);
    expect(frames[start]?.landed).toBe(1);
  });
});
