import { along, ease } from '../../model/ease';
import { blinkAt } from '../look/blink';
import { SECONDS_UNTIL_HE_POINTS } from '../professor/acting';
import type { Point } from '../../model/level';

export interface DoorPose {
  readonly leaf: number;
  readonly tilt: number;
  readonly hop: number;
  readonly out: number;
  readonly lean: number;
  readonly gaze: Point;
  readonly lids: number;
}

export interface DoorMoment {
  readonly invitedAt: number;
  readonly knockedAt: number | null;
  readonly openedAt: number | null;
}

export const INVITE_SECONDS = 5.6;
export const OPEN_SECONDS = 0.42;

const LONGEST_WAIT_FOR_HIM = 2;
const WIDE_SECONDS = 0.32;
const BUMPS = [0.12, 0.5] as const;
const SHUT_AT = 3.75;
const AJAR = 68;
const WIDE = 108;
const FLAP = { leaf: 13, seconds: 0.26 } as const;

export const SHUT: DoorPose = { leaf: 0, tilt: 0, hop: 0, out: 0, lean: 0, gaze: { x: 0, y: 0 }, lids: 0 };

const WIDE_OPEN: DoorPose = { ...SHUT, leaf: WIDE, out: 1 };

export const firstInvitationAt = (helloAt: number | null): number =>
  Math.min(LONGEST_WAIT_FOR_HIM, (helloAt ?? LONGEST_WAIT_FOR_HIM) + SECONDS_UNTIL_HE_POINTS);

const joltAt = (since: number, size: number): number =>
  since < 0 ? 0 : size * Math.exp(-since * 9) * Math.sin(since * 30);

const arcAt = (since: number, seconds: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, since / seconds)));

const inviteAt = (t: number): DoorPose => {
  if (t < 0) {
    return SHUT;
  }
  const u = t % INVITE_SECONDS;
  return {
    leaf:
      AJAR * (ease(u, 0.95, 1.35) - ease(u, 3.4, SHUT_AT)) +
      BUMPS.reduce((sum, at) => sum + FLAP.leaf * arcAt(u - at, FLAP.seconds), 0),
    tilt: BUMPS.reduce((sum, at) => sum + joltAt(u - at, 2.6), joltAt(u - SHUT_AT, -1.8)),
    hop: 0,
    out: ease(u, 1.05, 1.5) - ease(u, 3.1, 3.5),
    lean: along(u, [
      [1.5, 0],
      [1.9, -5],
      [2.4, 4],
      [3, 0],
    ]),
    gaze: {
      x: along(u, [
        [1.4, -1],
        [1.8, -1],
        [2, 0.1],
      ]),
      y: along(u, [
        [1.8, 0],
        [2, 0.35],
      ]),
    },
    lids: blinkAt(u - 2.35) + blinkAt(u - 2.65),
  };
};

const knocked = (pose: DoorPose, since: number): DoorPose => ({
  ...pose,
  leaf: pose.leaf + FLAP.leaf * 1.6 * arcAt(since, FLAP.seconds),
  tilt: pose.tilt + joltAt(since, 5),
  hop: 9 * arcAt(since, 0.22),
});

const mix = (from: DoorPose, to: DoorPose, share: number): DoorPose => {
  const between = (one: number, other: number): number => one + (other - one) * share;
  return {
    leaf: between(from.leaf, to.leaf),
    tilt: between(from.tilt, to.tilt),
    hop: between(from.hop, to.hop),
    out: between(from.out, to.out),
    lean: between(from.lean, to.lean),
    gaze: { x: between(from.gaze.x, to.gaze.x), y: between(from.gaze.y, to.gaze.y) },
    lids: between(from.lids, to.lids),
  };
};

export const doorPoseAt = (now: number, moment: DoorMoment): DoorPose => {
  const { invitedAt, knockedAt, openedAt } = moment;
  if (openedAt !== null) {
    const from = doorPoseAt(openedAt, { ...moment, openedAt: null });
    return mix(from, WIDE_OPEN, ease(now - openedAt, 0, WIDE_SECONDS));
  }
  const invite = inviteAt(now - invitedAt);
  return knockedAt === null ? invite : knocked(invite, now - knockedAt);
};
