import { createSignal } from 'solid-js';
import {
  isReadyToWake,
  nextChangeAt,
  sessionAfter,
  type SessionAnswer,
  type SessionEvent,
  type SessionState,
  type SessionTime,
} from '../../model/session';
import type { SessionPorts } from './ports';
import type { Accessor } from 'solid-js';

export interface StateStore {
  readonly state: Accessor<SessionState>;
  readonly isReadyToWake: Accessor<boolean>;
  readonly current: () => SessionState;
  readonly time: () => SessionTime;
  readonly apply: (event: SessionEvent) => SessionAnswer;
  readonly watch: () => void;
}

export const createStateStore = ({ clock, timers, store }: SessionPorts, onTime: () => void): StateStore => {
  const startedAt = clock.now();
  let current = store.read(startedAt, clock.day(startedAt, store.settings().stopMinutes));
  let timer: number | undefined;
  const [state, setState] = createSignal<SessionState>(current);
  const [isReady, setIsReady] = createSignal(false);
  const time = (): SessionTime => {
    const now = clock.now();
    const settings = store.settings();
    const { stopMinutes } = current.kind === 'open' ? current.settings : settings;
    return { now, day: clock.day(now, stopMinutes), settings };
  };
  const watch = (): void => {
    timers.clearTimeout(timer);
    const moment = time();
    setIsReady(isReadyToWake(current, moment.now));
    const at = nextChangeAt(current, moment);
    if (at !== null) {
      timer = timers.setTimeout(() => {
        onTime();
        watch();
      }, at - moment.now);
    }
  };
  watch();
  return {
    state,
    isReadyToWake: isReady,
    current: () => current,
    time,
    apply: (event) => {
      const answer = sessionAfter(current, event);
      if (answer.state !== current) {
        current = answer.state;
        setState(current);
        store.write(current);
        watch();
      }
      return answer;
    },
    watch,
  };
};
