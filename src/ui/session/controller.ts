import {
  isLastLevelOver,
  parentStatus,
  type SessionAnswer,
  type SessionEvent,
  type SessionSettings,
  type SessionState,
  type SessionStatus,
} from '../../model/session';
import { createCounter } from './counter';
import { createNightfall } from './nightfall';
import { createStateStore } from './session-state';
import type { SessionPorts } from './ports';
import type { Accessor } from 'solid-js';

type ScreenEvent =
  | 'list-open'
  | 'level-start'
  | 'press'
  | 'run-start'
  | 'run-end'
  | 'goodbye'
  | 'open-now'
  | 'wake-tap';

export interface SessionController {
  readonly state: Accessor<SessionState>;
  readonly isReadyToWake: Accessor<boolean>;
  readonly fadesToNight: Accessor<boolean>;
  readonly send: (type: ScreenEvent) => SessionAnswer;
  readonly status: () => SessionStatus;
  readonly settings: () => SessionSettings;
  readonly changeSettings: (next: SessionSettings) => void;
  readonly count: (isCounted: boolean) => void;
  readonly showWorkshop: (isShown: boolean) => void;
  readonly onLastLevelOver: (run: () => void) => void;
  readonly hide: () => void;
  readonly show: () => void;
}

export const createSession = (ports: SessionPorts): SessionController => {
  const { clock, store } = ports;
  let endLastLevel: (() => void) | undefined;
  const states = createStateStore(ports, () => {
    apply({ type: 'tick', now: clock.now() });
    nightfall.check();
  });
  const { state, isReadyToWake, current, time, watch } = states;
  const apply = (event: SessionEvent): SessionAnswer => {
    const answer = states.apply(event);
    if (isLastLevelOver(answer.state)) {
      endLastLevel?.();
    }
    return answer;
  };
  const nightfall = createNightfall(states, apply);
  const counter = createCounter(ports, apply);
  return {
    state,
    isReadyToWake,
    fadesToNight: nightfall.fades,
    send: (type) => apply({ type, ...time() }),
    status: () => parentStatus(current(), time()),
    settings: store.settings,
    changeSettings: store.changeSettings,
    count: (isCounted) => {
      nightfall.endFade();
      counter.count(isCounted);
    },
    showWorkshop: nightfall.showWorkshop,
    onLastLevelOver: (run) => {
      endLastLevel = run;
    },
    hide: () => {
      counter.hide();
      apply({ type: 'hide', now: clock.now() });
      store.write(current());
    },
    show: () => {
      const before = current();
      apply({ type: 'show', ...time() });
      counter.show(before.kind === 'open' && current().kind !== 'open');
      watch();
      nightfall.check();
    },
  };
};
