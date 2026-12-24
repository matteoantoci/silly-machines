import { describe, expect, test } from 'vitest';
import { SECONDS_UNTIL_HE_POINTS } from '../professor/acting';
import {
  doorPoseAt,
  firstInvitationAt,
  INVITE_SECONDS,
  OPEN_SECONDS,
  SHUT,
  type DoorMoment,
  type DoorPose,
} from './door-motion';

const FRAMES_PER_SECOND = 60;
const LONGEST_WAIT = 0.5;
const FASTEST = { leaf: 9, tilt: 2.2, hop: 2.5, out: 0.12, lids: 0.35 } as const;
const MOMENTS = [0, 0.2, 1.1, 1.4, 2.4, 3.3, 3.6, 3.8, 5] as const;

const INVITING: DoorMoment = { invitedAt: 0, knockedAt: null, openedAt: null };

const framesOf = (moment: DoorMoment, from: number, until: number): readonly DoorPose[] =>
  Array.from({ length: Math.round((until - from) * FRAMES_PER_SECOND) + 1 }, (_, i) =>
    doorPoseAt(from + i / FRAMES_PER_SECOND, moment)
  );

const paceOf = (poses: readonly DoorPose[]): number =>
  Math.max(
    ...poses.flatMap((pose, i) => {
      const before = poses[i - 1] ?? pose;
      return [
        Math.abs(pose.leaf - before.leaf) / FASTEST.leaf,
        Math.abs(pose.tilt - before.tilt) / FASTEST.tilt,
        Math.abs(pose.hop - before.hop) / FASTEST.hop,
        Math.abs(pose.out - before.out) / FASTEST.out,
        Math.abs(pose.lids - before.lids) / FASTEST.lids,
      ];
    })
  );

const motionOf = (one: DoorPose, other: DoorPose): number =>
  Math.abs(one.tilt - other.tilt) + Math.abs(one.leaf - other.leaf) + Math.abs(one.hop - other.hop);

const isDragonInTheWood = ({ out, leaf }: DoorPose): boolean => out > 0 && leaf < 1;

const isWideOpen = ({ leaf, out }: DoorPose): boolean => leaf > 90 && out === 1;

const motionsBetween = (poses: readonly DoorPose[], others: readonly DoorPose[]): readonly number[] =>
  poses.map((pose, i) => motionOf(pose, others[i]!));

describe('the invitation of the door', () => {
  const frames = framesOf(INVITING, 0, 2 * INVITE_SECONDS);
  const first = frames.slice(0, INVITE_SECONDS * FRAMES_PER_SECOND);

  test('bumps in the first half second, then the dragon looks out and goes back, then the door rests', () => {
    const early = first.slice(0, FRAMES_PER_SECOND / 2);
    const out = first.findIndex(({ out: share }) => share === 1);
    const back = first.findLastIndex(({ out: share }) => share > 0);

    expect(Math.max(...early.map(({ tilt }) => Math.abs(tilt)))).toBeGreaterThan(1);
    expect(out).toBeGreaterThan(early.length);
    expect(out).toBeLessThan(2 * FRAMES_PER_SECOND);
    expect(back - out).toBeGreaterThan(FRAMES_PER_SECOND);
    expect(first.slice(-FRAMES_PER_SECOND).every((pose) => motionOf(pose, SHUT) < 0.01)).toBe(true);
  });

  test('comes again', () => {
    expect(frames.slice(first.length).some(({ out }) => out === 1)).toBe(true);
  });

  test('never shows the dragon through a shut door', () => {
    expect(frames.filter(isDragonInTheWood)).toEqual([]);
  });

  test('has no jump', () => {
    expect(paceOf(frames)).toBeLessThan(1);
  });

  test('waits for its turn', () => {
    expect(doorPoseAt(1.5, { ...INVITING, invitedAt: 2 })).toEqual(SHUT);
  });
});

const openingWith = (helloAt: number): readonly DoorPose[] =>
  Array.from({ length: 8 * FRAMES_PER_SECOND }, (_, i) => {
    const t = i / FRAMES_PER_SECOND;
    return doorPoseAt(t, { ...INVITING, invitedAt: firstInvitationAt(t < helloAt ? null : helloAt) });
  });

describe('the first invitation', () => {
  test.each([0, 0.4, 1])('answers his pointing when his hello starts after %f s', (helloAt) => {
    const poses = openingWith(helloAt);
    const points = helloAt + SECONDS_UNTIL_HE_POINTS;
    const bump = poses.findIndex(({ tilt }) => Math.abs(tilt) > 0.5) / FRAMES_PER_SECOND;
    const dragon = poses.findIndex(({ out }) => out > 0.5) / FRAMES_PER_SECOND;

    expect(bump - points).toBeGreaterThan(0);
    expect(bump - points).toBeLessThan(0.25);
    expect(dragon - points).toBeLessThan(1.4);
  });

  test('comes without him when his clip is late or missing, and never jumps', () => {
    for (const helloAt of [1.5, 1.95, 2.3, 3.4, Number.POSITIVE_INFINITY]) {
      const poses = openingWith(helloAt);

      expect(poses.findIndex(({ tilt }) => Math.abs(tilt) > 0.5) / FRAMES_PER_SECOND).toBeLessThan(2.5);
      expect(paceOf(poses)).toBeLessThan(1);
    }
  });
});

describe.each(MOMENTS)('a tap %f s after the start', (at) => {
  test('beside the door makes the door bump, with no jump', () => {
    const knocked = framesOf({ ...INVITING, knockedAt: at }, at, at + 0.4);
    const calm = framesOf(INVITING, at, at + 0.4);
    const moved = motionsBetween(knocked, calm);

    expect(moved[0]).toBe(0);
    expect(Math.max(...moved)).toBeGreaterThan(10);
    expect(moved.at(-1)).toBeLessThan(1);
    expect(paceOf(knocked)).toBeLessThan(1.6);
  });

  test('on the door opens it wide before the place comes, with no jump', () => {
    const opening = framesOf({ ...INVITING, openedAt: at }, at, at + OPEN_SECONDS);
    const wide = opening.findIndex(isWideOpen);

    expect(motionOf(opening[0]!, doorPoseAt(at, INVITING))).toBe(0);
    expect(wide).toBeGreaterThan(0);
    expect(wide / FRAMES_PER_SECOND).toBeLessThan(LONGEST_WAIT);
    expect(opening.at(-1)?.leaf).toBeGreaterThan(90);
    expect(paceOf(opening)).toBeLessThan(1.6);
  });
});

test('the place comes after at most half a second', () => {
  expect(OPEN_SECONDS).toBeLessThanOrEqual(LONGEST_WAIT);
});
