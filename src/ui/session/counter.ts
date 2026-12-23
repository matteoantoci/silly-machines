import type { SessionEvent } from '../../model/session';
import type { SessionPorts } from './ports';

export const TICK_MS = 15_000;

interface Counter {
  readonly count: (isCounted: boolean) => void;
  readonly hide: () => void;
  readonly show: (hasEnded: boolean) => void;
}

export const createCounter = (
  { clock, timers, isVisible: startsVisible }: Omit<SessionPorts, 'store'>,
  apply: (event: SessionEvent) => void
): Counter => {
  let ticks: number | undefined;
  let isCounted = false;
  let isVisible = startsVisible;
  const update = (): void => {
    timers.clearInterval(ticks);
    if (!isVisible) {
      return;
    }
    apply({ type: isCounted ? 'count-start' : 'count-stop', now: clock.now() });
    if (isCounted) {
      ticks = timers.setInterval(() => apply({ type: 'tick', now: clock.now() }), TICK_MS);
    }
  };
  return {
    count: (next) => {
      isCounted = next;
      update();
    },
    hide: () => {
      isVisible = false;
      timers.clearInterval(ticks);
    },
    show: (hasEnded) => {
      isVisible = true;
      isCounted &&= !hasEnded;
      update();
    },
  };
};
