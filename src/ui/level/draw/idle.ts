import { ease } from '../../../model/ease';
import { OPENING_SECONDS, type LevelState } from '../../../model/level-state';
import { BLINK_SECONDS, blinkAt } from '../../look/blink';
import { lookOf } from '../../look/look';
import { OPENINGS, openingId, type OpeningLook } from '../../look/openings';
import { openingTime, poseAt } from './opening';
import type { Cue } from '../../../model/cue';

const BREATH = { size: 0.022, speed: 2.1 } as const;
const SWAY = { angle: 0.03, speed: 1.15 } as const;
const FIRST_ACTION = 3.5;
const ACTION_STARTS = [0, 6.2, 13.4, 18.8] as const;
const ACTION_ROUND = 25.6;
const BLINK_STARTS = [0, 3.1, 7.4, 7.4 + BLINK_SECONDS] as const;
const BLINK_ROUND = 10.6;
const FIRST_BLINK = 1.6;
const SETTLE_SECONDS = 0.25;

type Pose = ReturnType<typeof poseAt>;

export interface StillPose extends Pose {
  readonly breath: number;
  readonly lids: number;
  readonly scene: number | null;
}

const REST: StillPose = { angle: 0, stretch: 1, right: 0, up: 0, breath: 0, lids: 0, scene: null };

const sinceLast = (starts: readonly number[], round: number, t: number): number | null => {
  const turn = t % round;
  return t < 0 ? null : turn - (starts.findLast((start) => start <= turn) ?? 0);
};

const actionSince = (t: number): number | null => sinceLast(ACTION_STARTS, ACTION_ROUND, t - FIRST_ACTION);

const breathAt = (t: number): number => BREATH.size * Math.sin(t * BREATH.speed);

const lidsAt = (t: number): number => blinkAt(sinceLast(BLINK_STARTS, BLINK_ROUND, t - FIRST_BLINK) ?? BLINK_SECONDS);

const idleAt = ({ poses }: OpeningLook, t: number): StillPose => {
  const since = actionSince(t);
  const scene = since !== null && since <= (poses.at(-1)?.at ?? 0) ? since : null;
  const action = scene === null ? REST : poseAt(poses, scene);
  return {
    ...action,
    angle: action.angle + SWAY.angle * Math.sin(t * SWAY.speed),
    breath: breathAt(t),
    lids: lidsAt(t),
    scene,
  };
};

const settledFrom = (pose: StillPose, t: number): StillPose => {
  const left = 1 - ease(t, 0, SETTLE_SECONDS);
  return {
    angle: pose.angle * left,
    stretch: 1 + (pose.stretch - 1) * left,
    right: pose.right * left,
    up: pose.up * left,
    breath: pose.breath * left,
    lids: pose.lids * left,
    scene: null,
  };
};

const settling = (look: OpeningLook, { phase, buildingSince }: LevelState, now: number): StillPose =>
  buildingSince === null || !('startedAt' in phase)
    ? REST
    : settledFrom(idleAt(look, phase.startedAt - buildingSince), now - phase.startedAt);

const openingAt = (look: OpeningLook, before: StillPose, t: number): StillPose => {
  const pose = poseAt(look.poses, t);
  const calm = ease(t, 0, SETTLE_SECONDS) * (1 - ease(t, OPENING_SECONDS - SETTLE_SECONDS, OPENING_SECONDS));
  return {
    angle: before.angle + pose.angle,
    stretch: before.stretch * pose.stretch,
    right: before.right + pose.right,
    up: before.up + pose.up,
    breath: before.breath + calm * breathAt(t),
    lids: before.lids,
    scene: t,
  };
};

export const stillPoseAt = (state: LevelState, now: number): StillPose => {
  const { phase, buildingSince, run } = state;
  const look = lookOf(OPENINGS, openingId(state.level));
  if (phase.kind === 'build') {
    return idleAt(look, now - (buildingSince ?? now));
  }
  if (phase.kind === 'ended') {
    const t = Math.max(0, now - phase.startedAt - run.seconds);
    return { ...REST, breath: breathAt(t), lids: lidsAt(t) };
  }
  const before = settling(look, state, now);
  const t = openingTime(state, now);
  return t === null ? before : openingAt(look, before, t);
};

export const actionCue = ({ phase, buildingSince, level }: LevelState, before: number, now: number): Cue | null => {
  const since = phase.kind === 'build' && buildingSince !== null ? actionSince(now - buildingSince) : null;
  return since !== null && since < now - before ? (lookOf(OPENINGS, openingId(level)).sound ?? null) : null;
};
