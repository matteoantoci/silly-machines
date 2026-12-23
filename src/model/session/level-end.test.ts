import { describe, expect, test } from 'vitest';
import {
  DEFAULT_SESSION_SETTINGS,
  isLevelOver,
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

  expect(isLevelOver(played)).toBe(false);
});

test('the first run that ends after the level allowance ends the last level, and not before its end', () => {
  const pressed = after(play(lastLevel(), 0, 295), 'press', 295);
  const running = play(after(pressed, 'run-start', 295), 295, 310);
  expect(isLevelOver(running)).toBe(false);
  expect(nextChangeAt(running, { now: START + 310 * SECOND, day, settings })).toBeNull();

  expect(isLevelOver(after(running, 'run-end', 311))).toBe(true);
});

test('a run longer than the quiet time is not cut', () => {
  const running = play(after(play(lastLevel(), 0, 295), 'run-start', 295), 295, 420);

  expect(isLevelOver(running)).toBe(false);
});

test('60 s with no press after the level allowance end the last level', () => {
  const quiet = play(lastLevel(), 0, 359);
  expect(isLevelOver(quiet)).toBe(false);
  expect(nextChangeAt(quiet, { now: START + 359 * SECOND, day, settings })).toBe(START + 360 * SECOND);

  expect(isLevelOver(after(quiet, 'tick', 360))).toBe(true);
});

test('each press after the level allowance gives 60 s more', () => {
  const pressed = after(play(lastLevel(), 0, 350), 'press', 350);

  expect(isLevelOver(play(pressed, 350, 409))).toBe(false);
  expect(isLevelOver(play(pressed, 350, 410))).toBe(true);
});

test('a phone that sleeps and a clock that jumps do not use the time of the last level', () => {
  const hidden = after(play(lastLevel(), 0, 290), 'hide', 290);
  const shown = send(hidden, [
    { type: 'show', now: START + 20 * MINUTE, day },
    { type: 'count-start', now: START + 20 * MINUTE },
  ]);
  const jumped = after(shown, 'tick', 40 * 60);

  expect(jumped).toMatchObject({ kind: 'open', usedMs: 290 * SECOND });
  expect(isLevelOver(jumped)).toBe(false);
  expect(isLevelOver(after(jumped, 'tick', 40 * 60 + 60))).toBe(false);
});

interface Session {
  readonly usedTodayMs?: number;
  readonly byParent?: boolean;
  readonly stop?: number;
}

const otherLevelAt = (seconds: number, { usedTodayMs = 0, byParent = false, stop = day.stop }: Session = {}) => {
  const playDay = { ...day, stop };
  const awake: SessionState = { kind: 'awake', today: { start: day.start, usedMs: usedTodayMs }, byParent };
  const list = send(awake, [{ type: 'list-open', now: START, day: playDay, settings }]);
  const now = START + seconds * SECOND;
  return sessionAfter(play(list, 0, seconds), { type: 'level-start', now, day: playDay });
};

const runOnce = (state: SessionState, from: number, to: number): SessionState =>
  after(play(after(state, 'run-start', from), from, to), 'run-end', to);

const sleep = (state: SessionState, [from, to]: readonly [number, number], stop = day.stop): SessionState =>
  send(after(state, 'hide', from), [
    { type: 'show', now: START + to * SECOND, day: { ...day, stop } },
    { type: 'count-start', now: START + to * SECOND },
  ]);

describe('a level that is not the last one', () => {
  test('ends after the first run past the limit and the level allowance, and never in a run', () => {
    const { state, isLast } = otherLevelAt(9 * 60);
    expect(isLast).toBe(false);

    const early = runOnce(play(state, 540, 1190), 1190, 1200);
    expect(isLevelOver(early)).toBe(false);

    const running = play(after(early, 'run-start', 1201), 1201, 1320);
    expect(isLevelOver(running)).toBe(false);
    expect(isLevelOver(after(running, 'run-end', 1321))).toBe(true);
  });

  test('ends 60 s after the last press past the limit and the level allowance', () => {
    const quiet = play(otherLevelAt(9 * 60).state, 540, 1245);
    expect(nextChangeAt(quiet, { now: START + 1245 * SECOND, day, settings })).toBe(START + 1260 * SECOND);
    expect(isLevelOver(play(quiet, 1245, 1259))).toBe(false);
    expect(isLevelOver(play(quiet, 1245, 1260))).toBe(true);

    const pressed = after(quiet, 'press', 1245);
    expect(isLevelOver(play(pressed, 1245, 1304))).toBe(false);
    expect(isLevelOver(play(pressed, 1245, 1305))).toBe(true);
  });

  test('takes the minutes left of the day as its limit', () => {
    const { state, isLast } = otherLevelAt(0, { usedTodayMs: 35 * MINUTE });

    expect(isLast).toBe(false);
    expect(isLevelOver(runOnce(play(state, 0, 895), 895, 900))).toBe(false);
    expect(isLevelOver(runOnce(play(state, 0, 895), 895, 901))).toBe(true);
  });

  test('ends past the stop time and the level allowance, also after a sleep of the phone', () => {
    const stop = START + 20 * MINUTE;
    const awake = sleep(play(otherLevelAt(0, { stop }).state, 0, 60), [60, 1190], stop);
    const late = play(awake, 1190, 1495);

    expect(isLevelOver(runOnce(late, 1495, 1500))).toBe(false);
    expect(isLevelOver(runOnce(late, 1495, 1501))).toBe(true);
    expect(nextChangeAt(late, { now: START + 1495 * SECOND, day, settings })).toBe(START + 1560 * SECOND);
    expect(isLevelOver(play(late, 1495, 1560))).toBe(true);
  });

  test('does not use the time of a sleep of the phone', () => {
    const awake = sleep(play(otherLevelAt(0).state, 0, 1190), [1190, 2400]);

    expect(isLevelOver(play(awake, 2400, 2469))).toBe(false);
    expect(isLevelOver(play(awake, 2400, 2470))).toBe(true);
  });

  test('has no stop time in a session of the parent, but the limit', () => {
    const stop = START + 20 * MINUTE;
    const awake = sleep(play(otherLevelAt(0, { byParent: true, stop }).state, 0, 60), [60, 1190], stop);

    expect(isLevelOver(runOnce(play(awake, 1190, 2329), 2329, 2330))).toBe(false);
    expect(isLevelOver(runOnce(play(awake, 1190, 2330), 2330, 2331))).toBe(true);
  });
});

test('a restart of the app in the last level gives the night and no second last level', () => {
  const stored: unknown = JSON.parse(JSON.stringify(storedSession(play(lastLevel(), 0, 30))));
  const restored = restoreSession(stored, START + MINUTE, day);

  expect(restored).toMatchObject({ kind: 'asleep' });
  expect(sessionAfter(restored, { type: 'list-open', now: START + MINUTE, day, settings }).state).toBe(restored);
});
