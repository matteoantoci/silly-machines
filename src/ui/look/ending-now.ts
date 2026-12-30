import { CLIPS } from './clips';
import type { Ending } from '../../model/ending';
import type { Moment } from '../../model/level-state';

export interface EndingNow {
  readonly seconds: number | null;
  readonly isWishHidden: boolean;
  readonly stillAfter: string | null;
  readonly isOver: boolean;
}

const secondsOf = (moment: Moment | null): number | null => {
  const endingAt = moment?.run.endingAt ?? null;
  return moment && endingAt !== null ? moment.t - endingAt : null;
};

export const endingNow = ({ clip, frames }: Ending, moment: Moment | null): EndingNow => {
  const { wish, after } = CLIPS[clip];
  const seconds = secondsOf(moment);
  const hasStarted = seconds !== null && seconds > 0;
  const staysInClip = wish === 'kept in the clip';
  const isOver = !staysInClip && seconds !== null && seconds >= (frames.at(-1) ?? 0);
  return {
    seconds,
    isOver,
    isWishHidden:
      hasStarted && (staysInClip || wish === 'hidden from then on' || (wish === 'hidden during' && !isOver)),
    stillAfter: isOver ? after : null,
  };
};
