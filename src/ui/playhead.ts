export interface Pause {
  readonly at: number;
  readonly isOver: () => boolean;
}

export interface Playhead {
  readonly time: number;
  readonly waited: number;
}

export const LONGEST_WAIT = 3;

export const START: Playhead = { time: 0, waited: 0 };

export const moveOn = ({ time, waited }: Playhead, passed: number, pauses: readonly Pause[]): Playhead => {
  const next = time + passed;
  const pause = pauses.find(({ at, isOver }) => at >= time && at <= next && !isOver());
  return pause && waited < LONGEST_WAIT ? { time: pause.at, waited: waited + passed } : { time: next, waited };
};
