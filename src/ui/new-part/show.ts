import { JOBS } from '../level/draw/job';
import { HELD, type Grip } from '../look/held';
import { frameAt, startOf } from '../professor/frames';
import type { Cue } from '../../model/cue';
import type { Part } from '../../model/parts';

const PEEKS_AT = startOf('pocket', HELD.peek.frame);
const RELEASED_AT = startOf('pocket', HELD.releasedAtFrame);
const FLIGHT_SECONDS = 0.35;
const LANDED_AT = RELEASED_AT + FLIGHT_SECONDS;
const JOB_AT = LANDED_AT + 0.1;
const LAST_LOOK = 0.15;

interface Show {
  readonly peeks: boolean;
  readonly grip: Grip | null;
  readonly landed: number | null;
  readonly squash: number;
  readonly job: number | null;
}

const squashAt = (since: number): number => (since < 0 ? 0 : 0.2 * Math.exp(-since * 12) * Math.cos(since * 26));

const jobAt = (part: Part, t: number): number | null => {
  const { from, until, speed } = JOBS[part].show;
  return t < JOB_AT ? null : Math.min(until, from + (t - JOB_AT) * speed);
};

export const showSeconds = (part: Part): number => {
  const { from, until, speed } = JOBS[part].show;
  return JOB_AT + (until - from) / speed + LAST_LOOK;
};

export const showAt = (part: Part, t: number): Show => {
  const now = frameAt('pocket', t);
  return {
    peeks: now === HELD.peek.frame,
    grip: HELD.grips.find(({ frame }) => frame === now) ?? null,
    landed: t >= RELEASED_AT ? Math.min(1, (t - RELEASED_AT) / FLIGHT_SECONDS) : null,
    squash: squashAt(t - LANDED_AT),
    job: jobAt(part, t),
  };
};

const moveCue = (cue: Cue, at: number, end: number): Cue => ({
  ...cue,
  at: at + cue.at,
  seconds: Math.min(cue.seconds ?? end, end - at - cue.at),
});

export const showCues = (part: Part): readonly Cue[] => {
  const { from, speed, touchedAt, cues } = JOBS[part].show;
  const at = JOB_AT + (touchedAt - from) / speed;
  return [{ at: PEEKS_AT, sound: 'pop' }, ...cues.map((cue) => moveCue(cue, at, showSeconds(part)))];
};
