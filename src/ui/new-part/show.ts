import { isElectrical, type Part } from '../../model/parts';
import { HELD, type Grip } from '../look/held';
import { PART_DRAWINGS } from '../parts';
import { frameAt, startOf } from '../professor/frames';
import { SPARK_SECONDS } from './power';
import type { Cue } from '../../model/cue';

const PEEKS_AT = startOf('pocket', HELD.peek.frame);
const RELEASED_AT = startOf('pocket', HELD.releasedAtFrame);
const FLIGHT_SECONDS = 0.35;
const LANDED_AT = RELEASED_AT + FLIGHT_SECONDS;
const JOB_AT = LANDED_AT + 0.1;
const LAST_LOOK = 0.15;

export interface Show {
  readonly peeks: boolean;
  readonly grip: Grip | null;
  readonly landed: number | null;
  readonly squash: number;
  readonly job: number | null;
  readonly untilPower: number;
}

const squashAt = (since: number): number => (since < 0 ? 0 : 0.2 * Math.exp(-since * 12) * Math.cos(since * 26));

const jobAt = (part: Part, t: number): number | null => {
  const { from, until, speed } = PART_DRAWINGS[part].job.show;
  return t < JOB_AT ? null : Math.min(until, from + (t - JOB_AT) * speed);
};

export const showSeconds = (part: Part): number => {
  const { from, until, speed } = PART_DRAWINGS[part].job.show;
  return JOB_AT + (until - from) / speed + LAST_LOOK;
};

const startsAt = (part: Part): number => {
  const { from, speed, touchedAt } = PART_DRAWINGS[part].job.show;
  return JOB_AT + (touchedAt - from) / speed;
};

export const showAt = (part: Part, t: number): Show => {
  const now = frameAt('pocket', t);
  return {
    peeks: now === HELD.peek.frame,
    grip: HELD.grips.find(({ frame }) => frame === now) ?? null,
    landed: t >= RELEASED_AT ? Math.min(1, (t - RELEASED_AT) / FLIGHT_SECONDS) : null,
    squash: squashAt(t - LANDED_AT),
    job: jobAt(part, t),
    untilPower: startsAt(part) - t,
  };
};

const moveCue = (cue: Cue, at: number, end: number): Cue => ({
  ...cue,
  at: at + cue.at,
  seconds: Math.min(cue.seconds ?? end, end - at - cue.at),
});

export const showCues = (part: Part): readonly Cue[] => {
  const { cues } = PART_DRAWINGS[part].job.show;
  const at = startsAt(part);
  const press: readonly Cue[] = isElectrical(part) ? [{ at: at - SPARK_SECONDS, sound: 'click' }] : [];
  return [{ at: PEEKS_AT, sound: 'pop' }, ...press, ...cues.map((cue) => moveCue(cue, at, showSeconds(part)))];
};
