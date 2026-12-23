import { CLIPS } from './clips';
import { lookOf } from './look';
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
  const { wish, after } = lookOf(CLIPS, clip);
  const seconds = secondsOf(moment);
  const hasStarted = seconds !== null && seconds > 0;
  const isOver = seconds !== null && seconds >= (frames.at(-1) ?? 0);
  return {
    seconds,
    isOver,
    isWishHidden: hasStarted && (wish === 'hidden from then on' || (wish === 'hidden during' && !isOver)),
    stillAfter: isOver ? after : null,
  };
};
