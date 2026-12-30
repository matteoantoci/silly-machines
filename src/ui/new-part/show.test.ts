import { describe, expect, test } from 'vitest';
import { PARTS, type Part } from '../../model/parts';
import { PART_DRAWINGS } from '../parts';
import { showAt, showCues, showSeconds } from './show';

const LONGEST_SHOW = 5;
const FRAMES_PER_SECOND = 60;

const ALL_PARTS = Object.keys(PARTS) as Part[];

const framesOf = (part: Part) =>
  Array.from({ length: Math.ceil(showSeconds(part) * FRAMES_PER_SECOND) }, (_, i) =>
    showAt(part, i / FRAMES_PER_SECOND)
  );

const placeOf = ({ peeks, grip, landed }: ReturnType<typeof showAt>): string => {
  if (peeks) {
    return 'pocket';
  }
  if (grip) {
    return 'hand';
  }
  if (landed === null) {
    return 'nowhere';
  }
  return landed < 1 ? 'air' : 'floor';
};

describe.each(ALL_PARTS)('the new-part scene of the %s', (part) => {
  test('takes at most 5 s', () => {
    expect(showSeconds(part)).toBeLessThanOrEqual(LONGEST_SHOW);
  });

  test('shows the whole job, and only once', () => {
    const times = framesOf(part)
      .map(({ job }) => job)
      .filter((job) => job !== null);
    const { from, until } = PART_DRAWINGS[part].job.show;

    expect(times[0]).toBeCloseTo(from, 1);
    expect(times.at(-1)).toBeCloseTo(until, 1);
    expect(times).toEqual(times.toSorted((one, other) => one - other));
  });

  test('shows the part in the pocket, in his hand, in the air and on the floor, with no gap', () => {
    const places = framesOf(part).map(placeOf);
    const changes = places.filter((place, i) => place !== places[i - 1]);

    expect(changes).toEqual(['nowhere', 'pocket', 'hand', 'air', 'floor']);
  });
});

describe('the start of a new tool', () => {
  test.each([
    ['fan', 'fan'],
    ['magnet', 'hum'],
  ] as const)('is a red button before the power for the %s', (part, noise) => {
    const press = showCues(part).find(({ sound }) => sound === 'click');
    const work = showCues(part).find(({ sound }) => sound === noise);

    expect(press!.at).toBeLessThan(work!.at);
    expect(showAt(part, work!.at).untilPower).toBeCloseTo(0, 5);
  });

  test.each(['cushion', 'cheese', 'boot'] as const)('is no button for the %s', (part) => {
    expect(showCues(part).map(({ sound }) => sound)).not.toContain('click');
  });
});
