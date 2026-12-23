import { expect, test } from 'vitest';
import {
  DEFAULT_SESSION_SETTINGS,
  isLastLevelOver,
  nextChangeAt,
  restoreSession,
  sessionAfter,
  storedSession,
  type PlayDay,
  type SessionEvent,
  type SessionState,
} from './index';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const START = 10 * HOUR;
const settings = DEFAULT_SESSION_SETTINGS;
const day: PlayDay = { start: 5 * HOUR, stop: 20 * HOUR, next: 29 * HOUR };
const NEARLY_USED = 44 * MINUTE;

type Simple = 'press' | 'run-start' | 'run-end' | 'tick' | 'hide' | 'count-start';

const after = (state: SessionState, type: Simple, seconds: number): SessionState =>
  sessionAfter(state, { type, now: START + seconds * SECOND }).state;

const send = (state: SessionState, events: readonly SessionEvent[]): SessionState =>
  events.reduce((current, event) => sessionAfter(current, event).state, state);

const play = (state: SessionState, from: number, to: number): SessionState => {
  let current = state;
  for (let seconds = from + 15; seconds < to; seconds += 15) {
    current = after(current, 'tick', seconds);
  }
  return after(current, 'tick', to);
};

const lastLevel = (): SessionState =>
  send({ kind: 'awake', today: { start: day.start, usedMs: NEARLY_USED }, byParent: false }, [
    { type: 'list-open', now: START, day, settings },
    { type: 'level-start', now: START, day },
  ]);

test('a run in the level allowance does not end the last level', () => {
  const played = after(play(after(lastLevel(), 'run-start', 280), 280, 299), 'run-end', 300);

  expect(isLastLevelOver(played)).toBe(false);
});

test('the first run that ends after the level allowance ends the last level, and not before its end', () => {
  const pressed = after(play(lastLevel(), 0, 295), 'press', 295);
  const running = play(after(pressed, 'run-start', 295), 295, 310);
  expect(isLastLevelOver(running)).toBe(false);
  expect(nextChangeAt(running, { now: START + 310 * SECOND, day, settings })).toBeNull();

  expect(isLastLevelOver(after(running, 'run-end', 311))).toBe(true);
});

test('a run longer than the quiet time is not cut', () => {
  const running = play(after(play(lastLevel(), 0, 295), 'run-start', 295), 295, 420);

  expect(isLastLevelOver(running)).toBe(false);
});

test('60 s with no press after the level allowance end the last level', () => {
  const quiet = play(lastLevel(), 0, 359);
  expect(isLastLevelOver(quiet)).toBe(false);
  expect(nextChangeAt(quiet, { now: START + 359 * SECOND, day, settings })).toBe(START + 360 * SECOND);

  expect(isLastLevelOver(after(quiet, 'tick', 360))).toBe(true);
});

test('each press after the level allowance gives 60 s more', () => {
  const pressed = after(play(lastLevel(), 0, 350), 'press', 350);

  expect(isLastLevelOver(play(pressed, 350, 409))).toBe(false);
  expect(isLastLevelOver(play(pressed, 350, 410))).toBe(true);
});

test('a phone that sleeps and a clock that jumps do not use the time of the last level', () => {
  const hidden = after(play(lastLevel(), 0, 290), 'hide', 290);
  const shown = send(hidden, [
    { type: 'show', now: START + 20 * MINUTE, day },
    { type: 'count-start', now: START + 20 * MINUTE },
  ]);
  const jumped = after(shown, 'tick', 40 * 60);

  expect(jumped).toMatchObject({ kind: 'open', lastLevel: { playedMs: 290 * SECOND } });
  expect(isLastLevelOver(jumped)).toBe(false);
  expect(isLastLevelOver(after(jumped, 'tick', 40 * 60 + 60))).toBe(false);
});

test('a level that is not the last one never ends by itself', () => {
  const open = sessionAfter(
    { kind: 'awake', today: { start: day.start, usedMs: 0 }, byParent: false },
    { type: 'list-open', now: START, day, settings }
  ).state;
  const started = sessionAfter(open, { type: 'level-start', now: START, day });
  const played = after(play(after(started.state, 'run-start', 1), 1, 1200), 'run-end', 1200);

  expect(started.isLast).toBe(false);
  expect(isLastLevelOver(played)).toBe(false);
});

test('a restart of the app in the last level gives the night and no second last level', () => {
  const stored: unknown = JSON.parse(JSON.stringify(storedSession(play(lastLevel(), 0, 30))));
  const restored = restoreSession(stored, START + MINUTE, day);

  expect(restored).toMatchObject({ kind: 'asleep' });
  expect(sessionAfter(restored, { type: 'list-open', now: START + MINUTE, day, settings }).state).toBe(restored);
});
