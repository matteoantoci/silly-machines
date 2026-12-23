import { openSessionStore, type SessionStore } from '../../shell/session';
import { SESSION_KEYS } from '../../shell/session-keys';
import { createSession, type SessionController } from './controller';
import type { PlayDay, SessionState } from '../../model/session';
import type { Texts } from '../../shell/texts';
import type { Clock, Timers } from './ports';

export const MIN = 60_000;
export const H = 60 * MIN;
const DAY = 24 * H;

export const at = (day: number, hours: number, minutes = 0): number => day * DAY + hours * H + minutes * MIN;

const playDay = (now: number, stopMinutes: number): PlayDay => {
  const day = Math.floor((now - 5 * H) / DAY);
  return { start: at(day, 5), stop: day * DAY + stopMinutes * MIN, next: at(day + 1, 5) };
};

type Timer = { readonly at: number; readonly run: () => void; readonly every: number | null };

type FakePage = {
  readonly clock: Clock;
  readonly timers: Timers;
  readonly advance: (ms: number) => void;
  readonly pending: () => number;
};

const fakePage = (start: number): FakePage => {
  let now = start;
  let nextId = 1;
  const timers = new Map<number, Timer>();
  const add = (run: () => void, ms: number, every: number | null): number => {
    const id = nextId;
    nextId += 1;
    timers.set(id, { at: now + ms, run, every });
    return id;
  };
  const clear = (id: number | undefined): void => {
    timers.delete(id ?? 0);
  };
  const due = (end: number): [number, Timer] | undefined =>
    [...timers].filter(([, timer]) => timer.at <= end).toSorted(([, a], [, b]) => a.at - b.at)[0];
  const fire = (id: number, timer: Timer): void => {
    now = timer.at;
    timers.delete(id);
    if (timer.every !== null) {
      timers.set(id, { ...timer, at: timer.at + timer.every });
    }
    timer.run();
  };
  const clock: Clock = { now: () => now, day: playDay };
  const page: Timers = {
    setTimeout: (run, ms) => add(run, ms, null),
    clearTimeout: clear,
    setInterval: (run, ms) => add(run, ms, ms),
    clearInterval: clear,
  };
  return {
    clock,
    timers: page,
    advance: (ms: number): void => {
      const end = now + ms;
      for (let next = due(end); next; next = due(end)) {
        fire(...next);
      }
      now = end;
    },
    pending: (): number => timers.size,
  };
};

const memoryStorage = (texts: Map<string, string>): Texts => ({
  getItem: (key) => texts.get(key) ?? null,
  setItem: (key, text) => {
    texts.set(key, text);
  },
});

export type Run = {
  readonly session: SessionController;
  readonly page: FakePage;
  readonly storage: SessionStore;
  readonly stored: () => unknown;
};

export const launch = (start: number, state?: SessionState, isVisible = true): Run => {
  const texts = new Map<string, string>();
  const storage = openSessionStore(memoryStorage(texts));
  if (state) {
    storage.write(state);
  }
  const page = fakePage(start);
  const session = createSession({ clock: page.clock, timers: page.timers, isVisible, store: storage });
  const stored = (): unknown => JSON.parse(texts.get(SESSION_KEYS.session) ?? 'null');
  return { session, page, storage, stored };
};
