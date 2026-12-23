import type { PlayDay } from '../../model/session';
import type { SessionStore } from '../../shell/session';

export interface Clock {
  readonly now: () => number;
  readonly day: (now: number, stopMinutes: number) => PlayDay;
}

export interface Timers {
  readonly setTimeout: (run: () => void, ms: number) => number;
  readonly clearTimeout: (id: number | undefined) => void;
  readonly setInterval: (run: () => void, ms: number) => number;
  readonly clearInterval: (id: number | undefined) => void;
}

export interface SessionPorts {
  readonly clock: Clock;
  readonly timers: Timers;
  readonly isVisible: boolean;
  readonly store: SessionStore;
}
