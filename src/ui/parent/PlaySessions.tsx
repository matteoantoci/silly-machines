import { createSignal, For, Show } from 'solid-js';
import { DAY_MINUTES, REST_MINUTES, SESSION_MINUTES, STOP_MINUTES, type SessionSettings } from '../../model/session';
import { clockText, isProfessorAsleep, planLine, spanText, statusLine } from './session-texts';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

interface ChoiceProps<Value extends number> {
  readonly label: string;
  readonly values: readonly Value[];
  readonly current: Value;
  readonly textOf: (value: Value) => string;
  readonly onPick: (value: Value) => void;
  readonly children: JSX.Element;
}

const Choice = <Value extends number>(props: ChoiceProps<Value>): JSX.Element => (
  <>
    <h3>{props.label}</h3>
    <div class="parent-choice" role="group" aria-label={props.label}>
      <For each={props.values}>
        {(value) => (
          <button
            type="button"
            data-value={value}
            aria-pressed={value === props.current ? 'true' : 'false'}
            onClick={() => props.onPick(value)}
          >
            {props.textOf(value)}
          </button>
        )}
      </For>
    </div>
    <p>{props.children}</p>
  </>
);

interface LimitsProps {
  readonly settings: SessionSettings;
  readonly onChange: (part: Partial<SessionSettings>) => void;
}

const Limits = (props: LimitsProps): JSX.Element => (
  <>
    <Choice
      label="Minutes per session"
      values={SESSION_MINUTES}
      current={props.settings.minutes}
      textOf={String}
      onPick={(minutes) => props.onChange({ minutes })}
    >
      Time counts only while a level or a place is on the screen. The limit never cuts a level, so a session can end a
      few minutes late.
    </Choice>
    <Choice
      label="Minutes per day"
      values={DAY_MINUTES}
      current={props.settings.dayMinutes}
      textOf={String}
      onPick={(dayMinutes) => props.onChange({ dayMinutes })}
    >
      The play time of all sessions in a day. A new day starts at 5:00.
    </Choice>
    <Choice
      label="Rest time"
      values={REST_MINUTES}
      current={props.settings.restMinutes}
      textOf={spanText}
      onPick={(restMinutes) => props.onChange({ restMinutes })}
    >
      The shortest time from the goodbye to the next session.
    </Choice>
    <Choice
      label="Stop time"
      values={STOP_MINUTES}
      current={props.settings.stopMinutes}
      textOf={clockText}
      onPick={(stopMinutes) => props.onChange({ stopMinutes })}
    >
      No new session starts after the stop time minus the minutes per session. At the stop time, the next level is the
      last level.
    </Choice>
  </>
);

export const PlaySessions = (props: ParentTools): JSX.Element => {
  const { session, routes } = props;
  const [status, setStatus] = createSignal(session.status());
  const [settings, setSettings] = createSignal(session.settings());
  const change = (part: Partial<SessionSettings>): void => {
    const next = { ...session.settings(), ...part };
    session.changeSettings(next);
    setSettings(next);
    setStatus(session.status());
  };
  return (
    <section class="play-sessions">
      <h2>Play sessions</h2>
      <p role="status">
        <strong>{statusLine(status())}</strong>
      </p>
      <Show when={isProfessorAsleep(status())}>
        <button type="button" class="strong open-session" onClick={() => setStatus(routes.openSessionNow())}>
          Open a new session now
        </button>
        <p>
          The professor wakes when you press Done, also after the stop time and when the minutes per day are used. This
          session does not use the minutes per day.
        </p>
      </Show>
      <Limits settings={settings()} onChange={change} />
      <p>
        <strong>{planLine(settings())}</strong>
      </p>
      <p>A change applies from the next session. A session that is open keeps its minutes.</p>
    </section>
  );
};
