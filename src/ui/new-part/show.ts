import { JOBS } from '../level/draw/job';
import type { Cue } from '../../model/cue';
import type { Part } from '../../model/parts';

const REACH_AT = 0.2;
const IN_AT = 0.5;
const DEEP_AT = 0.65;
const FOUND_AT = 0.95;
const OUT_AT = 1.1;
const RAISED_AT = 1.4;
const LANDED_AT = 1.75;
const JOB_AT = 1.85;
const LAST_LOOK = 0.15;

const SHORT_ARM = 0.68;
const LEAN = 0.02;

interface Show {
  readonly arm: { readonly turn: number; readonly length: number; readonly isInPocket: boolean };
  readonly lean: number;
  readonly inHand: number | null;
  readonly landed: number | null;
  readonly squash: number;
  readonly job: number | null;
}

const ease = (t: number, from: number, until: number): number => {
  const u = Math.min(1, Math.max(0, (t - from) / (until - from)));
  return u * u * (3 - 2 * u);
};

const armAt = (t: number): Show['arm'] => {
  const turn = ease(t, REACH_AT, IN_AT) - ease(t, OUT_AT, RAISED_AT);
  const isInPocket = t >= IN_AT && t < OUT_AT;
  const deep = ease(t, IN_AT, DEEP_AT) - ease(t, FOUND_AT, OUT_AT);
  return { turn, length: 1 - (1 - SHORT_ARM) * (isInPocket ? 1 - deep : turn), isInPocket };
};

const searchAt = (t: number): number =>
  t > IN_AT && t < OUT_AT ? LEAN * Math.sin(((t - IN_AT) / (OUT_AT - IN_AT)) * 4 * Math.PI) : 0;

const squashAt = (since: number): number => (since < 0 ? 0 : 0.2 * Math.exp(-since * 12) * Math.cos(since * 26));

const jobAt = (part: Part, t: number): number | null => {
  const { from, until, speed } = JOBS[part].show;
  return t < JOB_AT ? null : Math.min(until, from + (t - JOB_AT) * speed);
};

export const showSeconds = (part: Part): number => {
  const { from, until, speed } = JOBS[part].show;
  return JOB_AT + (until - from) / speed + LAST_LOOK;
};

export const showAt = (part: Part, t: number): Show => ({
  arm: armAt(t),
  lean: searchAt(t),
  inHand: t >= DEEP_AT && t < RAISED_AT ? ease(t, DEEP_AT, RAISED_AT) : null,
  landed: t >= RAISED_AT ? Math.min(1, (t - RAISED_AT) / (LANDED_AT - RAISED_AT)) : null,
  squash: squashAt(t - LANDED_AT),
  job: jobAt(part, t),
});

const moveCue = (cue: Cue, at: number, end: number): Cue => ({
  ...cue,
  at: at + cue.at,
  seconds: Math.min(cue.seconds ?? end, end - at - cue.at),
});

export const showCues = (part: Part): readonly Cue[] => {
  const { from, speed, touchedAt, cues } = JOBS[part].show;
  const at = JOB_AT + (touchedAt - from) / speed;
  return [{ at: FOUND_AT, sound: 'pop' }, ...cues.map((cue) => moveCue(cue, at, showSeconds(part)))];
};
