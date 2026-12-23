import type { Ending } from '../ending';
import type { Chain } from './chain';
import type { Reactions } from './reactions';

const STILL_SECONDS = 0.35;

export const createFinish = (
  { delay, seconds }: Ending,
  chain: Chain,
  { isBusy }: Reactions
): ((time: number) => boolean) => {
  let stillSince = 0;
  return (time) => {
    const wonAt = chain.wonAt();
    if (wonAt !== null) {
      return time > wonAt + delay + seconds;
    }
    if (chain.isMoving() || isBusy(time)) {
      stillSince = time;
    }
    return time - stillSince > STILL_SECONDS;
  };
};
