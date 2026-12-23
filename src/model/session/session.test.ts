import { describe, expect, test } from 'vitest';
import {
  DEFAULT_SESSION_SETTINGS,
  parentStatus,
  isReadyToWake,
  restoreSession,
  restoreSettings,
  sessionAfter,
  LEVEL_ALLOWANCE_MS,
  storedSession,
  storedSettings,
} from './index';
import type { PlayDay, SessionAnswer, SessionEvent, SessionSettings, SessionState, SunStage, SunStep } from './index';

type Today = SessionState['today'];

const S = 1000;
const MIN = 60 * S;
const H = 60 * MIN;
const DAY = 24 * H;

const at = (day: number, hours: number, minutes = 0): number => day * DAY + hours * H + minutes * MIN;

const dayOf = (now: number, settings: SessionSettings = DEF): PlayDay => {
  const day = Math.floor((now - 5 * H) / DAY);
  return { start: at(day, 5), stop: day * DAY + settings.stopMinutes * MIN, next: at(day + 1, 5) };
};

const DEF: SessionSettings = DEFAULT_SESSION_SETTINGS;
const TEN: SessionSettings = { ...DEF, minutes: 10 };

const listOpen = (now: number, settings: SessionSettings = DEF): SessionEvent => ({
  type: 'list-open',
  now,
  day: dayOf(now, settings),
  settings,
});
const titleShow = (now: number, settings: SessionSettings = DEF): SessionEvent => ({
  type: 'title-show',
  now,
  day: dayOf(now, settings),
  settings,
});
const levelStart = (now: number): SessionEvent => ({ type: 'level-start', now, day: dayOf(now) });
const goodbye = (now: number, settings: SessionSettings = DEF): SessionEvent => ({
  type: 'goodbye',
  now,
  day: dayOf(now, settings),
});
const show = (now: number): SessionEvent => ({ type: 'show', now, day: dayOf(now) });
const wakeTap = (now: number): SessionEvent => ({ type: 'wake-tap', now, day: dayOf(now) });
const openNow = (now: number): SessionEvent => ({ type: 'open-now', now, day: dayOf(now) });

const T = at(0, 10);

const reloaded = (state: SessionState, now: number): SessionState =>
  restoreSession(JSON.parse(JSON.stringify(storedSession(state))), now, dayOf(now));

const FIRST: SessionState = restoreSession(null, T, dayOf(T));

const run = (state: SessionState, events: readonly SessionEvent[]): SessionAnswer =>
  events.reduce<SessionAnswer>((answer, event) => sessionAfter(answer.state, event), {
    state,
    step: null,
    isLast: false,
  });

const ticks = (from: number, to: number): SessionEvent[] => {
  const events: SessionEvent[] = [];
  for (let now = from + 15 * S; now < to; now += 15 * S) {
    events.push({ type: 'tick', now });
  }
  events.push({ type: 'tick', now: to });
  return events;
};

const usedOf = (state: SessionState): number => (state.kind === 'open' ? state.usedMs : Number.NaN);

const untilOf = (state: SessionState): number => (state.kind === 'asleep' ? state.until : Number.NaN);

const opened = (from: number, settings: SessionSettings = TEN, state: SessionState = FIRST): SessionState =>
  sessionAfter(state, listOpen(from, settings)).state;

type Play = { readonly settings?: SessionSettings; readonly ms?: number };

const session = (state: SessionState, from: number, { settings = DEF, ms = 15 * MIN }: Play = {}): SessionState =>
  run(state, [wakeTap(from), listOpen(from, settings), ...ticks(from, from + ms), goodbye(from + ms, settings)]).state;

const played = (from: number, settings: SessionSettings = DEF, state: SessionState = FIRST): SessionState =>
  run(opened(from, settings, state), [...ticks(from, from + 5 * MIN), { type: 'hide', now: from + 5 * MIN }]).state;

describe('the count of play time', () => {
  test('counts from the list-open, and a tick adds the counted step', () => {
    const answer = run(opened(T), ticks(T, T + 45 * S));

    expect(answer.state.kind).toBe('open');
    expect(usedOf(answer.state)).toBe(45 * S);
  });

  test('counts only between count-start and count-stop', () => {
    const answer = run(opened(T), [
      { type: 'tick', now: T + 10 * S },
      { type: 'count-stop', now: T + 20 * S },
      { type: 'tick', now: T + 50 * S },
      { type: 'count-start', now: T + 2 * MIN },
      { type: 'tick', now: T + 2 * MIN + 15 * S },
    ]);

    expect(usedOf(answer.state)).toBe(35 * S);
  });

  test('counts only between show and hide, and the shell starts the count again after a show', () => {
    const answer = run(opened(T), [
      { type: 'hide', now: T + 30 * S },
      { type: 'tick', now: T + 40 * S },
      show(T + 5 * MIN),
      { type: 'tick', now: T + 5 * MIN + 10 * S },
      { type: 'count-start', now: T + 6 * MIN },
      { type: 'tick', now: T + 6 * MIN + 15 * S },
    ]);

    expect(usedOf(answer.state)).toBe(45 * S);
  });

  test('counts 0 for a clock that goes back, and 0 for one step over 60 s', () => {
    const answer = run(opened(T + 10 * MIN), [
      { type: 'tick', now: T + 9 * MIN },
      { type: 'tick', now: T + 9 * MIN + 60 * S },
      { type: 'tick', now: T + 9 * MIN + 121 * S },
      { type: 'tick', now: T + 9 * MIN + 136 * S },
    ]);

    expect(usedOf(answer.state)).toBe(75 * S);
  });
});

const listAfter = (after: number, settings: SessionSettings = TEN): SessionAnswer =>
  run(opened(T, settings), [...ticks(T, T + after), listOpen(T + after, settings)]);

const stageOf = (state: SessionState): SunStage | SessionState['kind'] =>
  state.kind === 'open' ? state.shownStage : state.kind;

describe('the sun stage', () => {
  test('with 5 minutes, shows day at the first list and sunset at the next list', () => {
    const five = { ...DEF, minutes: 5 } as const;
    expect(stageOf(opened(T, five))).toBe('day');

    const next = listAfter(15 * S, five);

    expect(stageOf(next.state)).toBe('sunset');
    const dayToSunset: SunStep = { from: 'day', to: 'sunset' };
    expect(next.step).toEqual(dayToSunset);
  });

  test('with 10 minutes, shows late afternoon from 200 s and sunset over 300 s', () => {
    expect(listAfter(199 * S)).toMatchObject({ step: null, state: { shownStage: 'day' } });
    expect(listAfter(200 * S)).toMatchObject({
      step: { from: 'day', to: 'afternoon' },
      state: { shownStage: 'afternoon' },
    });
    expect(listAfter(300 * S)).toMatchObject({ state: { shownStage: 'afternoon' } });
    expect(listAfter(301 * S)).toMatchObject({ step: { from: 'day', to: 'sunset' }, state: { shownStage: 'sunset' } });
  });

  test('shows sunset when the time used reaches the limit', () => {
    expect(listAfter(30 * MIN, { ...DEF, minutes: 30 })).toMatchObject({ state: { shownStage: 'sunset' } });
  });

  test('changes only at a list-open, and gives each of the 3 steps', () => {
    const afternoon = run(opened(T), [...ticks(T, T + 250 * S)]);
    expect(stageOf(afternoon.state)).toBe('day');

    const first = sessionAfter(afternoon.state, listOpen(T + 250 * S, TEN));
    expect(first.step).toEqual({ from: 'day', to: 'afternoon' });

    const again = sessionAfter(first.state, listOpen(T + 250 * S, TEN));
    expect(again.step).toBeNull();

    const sunset = run(again.state, [...ticks(T + 250 * S, T + 320 * S), listOpen(T + 320 * S, TEN)]);
    expect(sunset.step).toEqual({ from: 'afternoon', to: 'sunset' });
  });
});

describe('the last level', () => {
  test('is a level start after a sunset list', () => {
    const sunset = listAfter(301 * S).state;

    expect(sessionAfter(sunset, levelStart(T + 301 * S)).isLast).toBe(true);
  });

  test('is a level start after a late-afternoon list only when the time used reached the limit', () => {
    const afternoon = listAfter(200 * S).state;
    const browse = (to: number): SessionAnswer => run(afternoon, [...ticks(T + 200 * S, T + to), levelStart(T + to)]);

    expect(sessionAfter(afternoon, levelStart(T + 200 * S)).isLast).toBe(false);
    expect(browse(599 * S).isLast).toBe(false);
    expect(browse(600 * S).isLast).toBe(true);
  });

  test('is not a level start after a day list', () => {
    expect(sessionAfter(opened(T), levelStart(T + 30 * S)).isLast).toBe(false);
  });
});

const usedTodayOf = (state: SessionState): number => state.today.usedMs;

const todayAt = (now: number, usedMs = 0): Today => ({ start: dayOf(now).start, usedMs });

const limitOf = (state: SessionState): number => (state.kind === 'open' ? state.limitMs : Number.NaN);

const awakeWith = (usedMs: number): SessionState => ({ kind: 'awake', today: todayAt(T, usedMs), byParent: false });

const PARENT_EVENING: SessionState = sessionAfter(
  sessionAfter(FIRST, titleShow(at(0, 21))).state,
  openNow(at(0, 21))
).state;

describe('the start conditions', () => {
  test('opens a session at a list-open until the stop time minus the minutes of a session', () => {
    expect(opened(at(0, 19, 45), DEF).kind).toBe('open');
    expect(opened(at(0, 19, 30), { ...DEF, minutes: 30 }).kind).toBe('open');
  });

  test('gives asleep until the next day start for a list-open after the stop time minus the minutes', () => {
    const late = sessionAfter(FIRST, listOpen(at(0, 19, 45) + 1));

    expect(late).toEqual({ state: { kind: 'asleep', until: at(1, 5), today: todayAt(T) }, step: null, isLast: false });
    expect(untilOf(opened(at(0, 19, 31), { ...DEF, minutes: 30 }))).toBe(at(1, 5));
  });

  test('uses the minutes of the settings for the stop rule, not the limit of the session', () => {
    expect(untilOf(opened(at(0, 19, 50), DEF, awakeWith(40 * MIN)))).toBe(at(1, 5));
    expect(limitOf(opened(at(0, 19, 45), DEF, awakeWith(40 * MIN)))).toBe(5 * MIN);
  });

  test('opens a session only when the budget left is more than 0, and else sleeps until the next day start', () => {
    expect(sessionAfter(awakeWith(45 * MIN), listOpen(at(0, 15))).state).toEqual({
      kind: 'asleep',
      until: at(1, 5),
      today: todayAt(T, 45 * MIN),
    });
    expect(opened(at(0, 15), DEF, awakeWith(45 * MIN - 1)).kind).toBe('open');
  });

  test('with 1 minute left, shows the sunset at the first list, and the first level is the last level', () => {
    const first = sessionAfter(awakeWith(44 * MIN), listOpen(at(0, 15)));

    expect(first).toMatchObject({ step: null, state: { kind: 'open', limitMs: MIN, shownStage: 'sunset' } });
    expect(sessionAfter(first.state, levelStart(at(0, 15))).isLast).toBe(true);
    expect(stageOf(opened(T, { ...DEF, minutes: 5 }))).toBe('day');
  });

  test('puts the professor to sleep at a title-show with the budget used, or after the stop time minus the minutes', () => {
    expect(untilOf(sessionAfter(awakeWith(45 * MIN), titleShow(at(0, 15))).state)).toBe(at(1, 5));
    expect(untilOf(sessionAfter(awakeWith(46 * MIN), titleShow(at(0, 15))).state)).toBe(at(1, 5));
    expect(untilOf(sessionAfter(FIRST, titleShow(at(0, 19, 46))).state)).toBe(at(1, 5));
    expect(untilOf(sessionAfter(FIRST, titleShow(at(0, 19, 31), { ...DEF, minutes: 30 })).state)).toBe(at(1, 5));
  });

  test('puts the professor to sleep at a title-show before 5:00, because the stop of that play day is past', () => {
    expect(sessionAfter(FIRST, titleShow(at(1, 3))).state).toEqual({
      kind: 'asleep',
      until: at(1, 5),
      today: todayAt(T),
    });
  });

  test('changes nothing at a title-show while a session can start', () => {
    const awake = awakeWith(30 * MIN);

    expect(sessionAfter(awake, titleShow(at(0, 19, 45))).state).toBe(awake);
    expect(sessionAfter(FIRST, titleShow(at(1, 5))).state).toBe(FIRST);
  });

  test('starts a new play day at 0 used', () => {
    const yesterday = awakeWith(45 * MIN);

    expect(sessionAfter(yesterday, titleShow(at(1, 5))).state).toBe(yesterday);
    expect(opened(at(1, 5), DEF, yesterday)).toMatchObject({
      kind: 'open',
      limitMs: 15 * MIN,
      today: { start: at(1, 5), usedMs: 0 },
    });
  });
});

describe('the day budget', () => {
  test('with 45 per day and 15 per session, is used by 3 sessions of 15 minutes, and then the professor sleeps until 5:00', () => {
    const first = session(FIRST, at(0, 9));
    const second = session(first, at(0, 11));
    const third = session(second, at(0, 13));

    expect(first).toEqual({ kind: 'asleep', until: at(0, 10, 15), today: todayAt(T, 15 * MIN) });
    expect(second).toEqual({ kind: 'asleep', until: at(0, 12, 15), today: todayAt(T, 30 * MIN) });
    expect(third).toEqual({ kind: 'asleep', until: at(1, 5), today: todayAt(T, 45 * MIN) });
  });

  test('takes only the minutes that a session used', () => {
    expect(session(FIRST, at(0, 9), { ms: 5 * MIN })).toEqual({
      kind: 'asleep',
      until: at(0, 10, 5),
      today: todayAt(T, 5 * MIN),
    });
  });

  test('takes the last level past the limit, and gives the next session the minutes left as its limit', () => {
    const second = session(session(FIRST, at(0, 9)), at(0, 11), { ms: 20 * MIN });
    expect(usedTodayOf(second)).toBe(35 * MIN);

    const next = opened(at(0, 13), DEF, sessionAfter(second, wakeTap(at(0, 13))).state);
    expect(limitOf(next)).toBe(10 * MIN);
    expect(run(next, [...ticks(at(0, 13), at(0, 13, 5) + 1), listOpen(at(0, 13, 5) + 1)]).state).toMatchObject({
      shownStage: 'sunset',
    });
  });

  test('gives a session at most the minutes per day when they are fewer than the minutes per session', () => {
    expect(limitOf(opened(T, { ...DEF, minutes: 30, dayMinutes: 15 }))).toBe(15 * MIN);
  });

  test('sleeps until the next day start after a goodbye with the budget used, and a minute left gives the rest time', () => {
    const first = session(FIRST, at(0, 9));

    expect(untilOf(session(first, at(0, 11), { ms: 29 * MIN }))).toBe(at(0, 12, 29));
    expect(untilOf(session(first, at(0, 11), { ms: 30 * MIN }))).toBe(at(1, 5));
  });

  test('is not used by a session that the parent opened, but the rest time follows its goodbye', () => {
    const first = session(FIRST, at(0, 9));
    const byParent = session(sessionAfter(first, openNow(at(0, 9, 30))).state, at(0, 9, 30), { ms: 30 * MIN });

    expect(byParent).toEqual({ kind: 'asleep', until: at(0, 11), today: todayAt(T, 15 * MIN) });
  });

  test('applies the budget and the stop time to the goodbye of a session that the parent opened', () => {
    const used: SessionState = { kind: 'asleep', until: at(1, 5), today: todayAt(T, 45 * MIN) };

    expect(untilOf(session(sessionAfter(used, openNow(at(0, 15))).state, at(0, 15)))).toBe(at(1, 5));
    expect(untilOf(session(PARENT_EVENING, at(0, 21)))).toBe(at(1, 5));
  });
});

describe('the rest time', () => {
  test('ends the rest time of the settings after the goodbye', () => {
    expect(untilOf(session(FIRST, at(0, 10), { ms: MIN }))).toBe(at(0, 11, 1));
    expect(untilOf(session(FIRST, at(0, 10), { settings: { ...DEF, restMinutes: 30 }, ms: MIN }))).toBe(at(0, 10, 31));
    expect(untilOf(session(FIRST, at(0, 10), { settings: { ...DEF, restMinutes: 120 }, ms: MIN }))).toBe(at(0, 12, 1));
  });

  test('counts from the goodbye, so a long last level moves the end of the rest time', () => {
    const last = run(opened(T), [...ticks(T, T + 301 * S), listOpen(T + 301 * S, TEN), levelStart(T + 301 * S)]);
    expect(last.isLast).toBe(true);

    const end = run(last.state, [...ticks(T + 301 * S, T + 9 * MIN), goodbye(T + 20 * MIN)]).state;
    expect(untilOf(end)).toBe(T + 80 * MIN);
  });

  test('ignores a wake tap before the end of the rest time, and wakes the professor after it', () => {
    const asleep = session(FIRST, at(0, 10), { ms: MIN });

    expect(isReadyToWake(asleep, at(0, 11, 1) - 1)).toBe(false);
    expect(sessionAfter(asleep, wakeTap(at(0, 11, 1) - 1)).state).toBe(asleep);

    expect(isReadyToWake(asleep, at(0, 11, 1))).toBe(true);
    expect(sessionAfter(asleep, wakeTap(at(0, 11, 1))).state).toEqual({
      kind: 'awake',
      today: todayAt(T, MIN),
      byParent: false,
    });
  });

  test('keeps the settings and the limit of the open session when the settings change', () => {
    const changed = run(opened(T, TEN), [
      ...ticks(T, T + 100 * S),
      listOpen(T + 100 * S, { minutes: 5, dayMinutes: 15, restMinutes: 120, stopMinutes: 1080 }),
    ]);
    expect(changed.state).toMatchObject({ shownStage: 'day', limitMs: 10 * MIN });

    expect(untilOf(sessionAfter(changed.state, goodbye(T + 100 * S)).state)).toBe(T + 100 * S + H);
  });
});

describe('the stop time', () => {
  test('sleeps until the next day start when the rest time ends after the stop time minus the minutes', () => {
    expect(untilOf(session(FIRST, at(0, 18, 30)))).toBe(at(0, 19, 45));
    expect(untilOf(session(FIRST, at(0, 18, 30), { ms: 15 * MIN + 1 }))).toBe(at(1, 5));
    expect(untilOf(session(FIRST, at(0, 18), { settings: { ...DEF, restMinutes: 120 } }))).toBe(at(1, 5));
  });

  test('shows the sunset at a list-open when the next level can end after the stop time', () => {
    const evening = run(opened(at(0, 19, 40), DEF), [
      ...ticks(at(0, 19, 40), at(0, 19, 41)),
      { type: 'count-stop', now: at(0, 19, 41) },
    ]).state;

    expect(sessionAfter(evening, listOpen(at(0, 19, 55))).state).toMatchObject({ shownStage: 'day' });
    expect(sessionAfter(evening, listOpen(at(0, 19, 55) + 1))).toMatchObject({
      step: { from: 'day', to: 'sunset' },
      state: { shownStage: 'sunset' },
    });
  });

  test('gives the last level at a level start at or after the stop time', () => {
    const evening = run(opened(at(0, 19, 40), DEF), [
      ...ticks(at(0, 19, 40), at(0, 19, 41)),
      { type: 'count-stop', now: at(0, 19, 41) },
      listOpen(at(0, 19, 50)),
    ]).state;

    expect(sessionAfter(evening, levelStart(at(0, 20) - 1)).isLast).toBe(false);
    expect(sessionAfter(evening, levelStart(at(0, 20))).isLast).toBe(true);
  });
});

describe('a session after "Open a new session now"', () => {
  const used: SessionState = { kind: 'asleep', until: at(1, 5), today: todayAt(T, 45 * MIN) };

  test('wakes the professor, also during the rest time, with the budget used, and after the stop time', () => {
    expect(sessionAfter(used, openNow(at(0, 21))).state).toEqual({
      kind: 'awake',
      today: todayAt(T, 45 * MIN),
      byParent: true,
    });
    expect(sessionAfter(session(FIRST, at(0, 9)), openNow(at(0, 9, 20))).state).toMatchObject({ byParent: true });
  });

  test('skips the budget and the start conditions, and the stop rules of the stage and of the last level', () => {
    const awake = sessionAfter(used, openNow(at(0, 21))).state;
    expect(sessionAfter(awake, titleShow(at(0, 21))).state).toBe(awake);

    const open = opened(at(0, 21), DEF, awake);
    expect(open).toMatchObject({ kind: 'open', byParent: true, limitMs: 15 * MIN });

    const later = run(open, [...ticks(at(0, 21), at(0, 21, 1)), listOpen(at(0, 21, 1))]);
    expect(later).toMatchObject({ step: null, state: { shownStage: 'day', today: todayAt(T, 45 * MIN) } });
    expect(sessionAfter(later.state, levelStart(at(0, 21, 1))).isLast).toBe(false);
  });

  test('has its own rules only until the next play day', () => {
    const awake = sessionAfter(used, openNow(at(0, 21))).state;

    expect(sessionAfter(awake, titleShow(at(1, 5) - 1)).state).toBe(awake);
    expect(opened(at(1, 8), DEF, awake)).toMatchObject({ kind: 'open', byParent: false });
    expect(untilOf(sessionAfter(awake, titleShow(at(1, 21))).state)).toBe(at(2, 5));
    expect(reloaded(awake, at(0, 23))).toEqual(awake);
    expect(reloaded(awake, at(1, 8))).toEqual({ kind: 'awake', today: todayAt(at(1, 8)), byParent: false });
  });

  test('changes nothing while a session is open', () => {
    const open = run(opened(T), ticks(T, T + MIN)).state;

    expect(sessionAfter(open, openNow(T + MIN)).state).toEqual(open);
  });
});

describe('a play day', () => {
  test('on a school day, starts the sessions at 16:00, 17:20, and 18:40', () => {
    const first = session(FIRST, at(0, 16));
    const second = session(first, at(0, 17, 20));
    expect(sessionAfter(second, wakeTap(at(0, 18, 40))).state.kind).toBe('awake');

    const third = session(second, at(0, 18, 40));
    expect(third).toEqual({ kind: 'asleep', until: at(1, 5), today: todayAt(T, 45 * MIN) });
  });

  test('on a school day, refuses a start after 19:45 when the budget has minutes left', () => {
    const ninety = { ...DEF, dayMinutes: 90 } as const;
    const third = [at(0, 16), at(0, 17, 20), at(0, 18, 40)].reduce<SessionState>(
      (state, from) => session(state, from, { settings: ninety }),
      FIRST
    );

    expect(untilOf(third)).toBe(at(1, 5));
    expect(untilOf(sessionAfter(awakeWith(45 * MIN), listOpen(at(0, 19, 46), ninety)).state)).toBe(at(1, 5));
  });

  test('on a weekend, starts the sessions at 9:00, 13:00, and 17:00, and the next play day starts at 0 used', () => {
    const third = [at(0, 9), at(0, 13), at(0, 17)].reduce<SessionState>((state, from) => session(state, from), FIRST);
    expect(untilOf(third)).toBe(at(1, 5));
    expect(sessionAfter(third, wakeTap(at(1, 5) - 1)).state.kind).toBe('asleep');

    const morning = sessionAfter(third, wakeTap(at(1, 8)));
    expect(morning.state).toEqual({ kind: 'awake', today: todayAt(at(1, 8)), byParent: false });
    expect(session(morning.state, at(1, 9))).toEqual({
      kind: 'asleep',
      until: at(1, 10, 15),
      today: todayAt(at(1, 9), 15 * MIN),
    });
  });
});

describe('the hidden gap', () => {
  test('keeps the session open with its minutes left after a hide of 5 minutes', () => {
    const shown = sessionAfter(played(at(0, 10)), show(at(0, 10, 10))).state;

    expect(shown).toMatchObject({ kind: 'open', usedMs: 5 * MIN, hiddenAt: null });
    expect(usedOf(run(shown, [{ type: 'tick', now: at(0, 10, 11) }]).state)).toBe(5 * MIN);
  });

  test('ends a partly used session after a hide of the rest time, with first light, and takes only its minutes', () => {
    expect(sessionAfter(played(at(0, 10)), show(at(0, 11, 5) - 1)).state.kind).toBe('open');

    const shown = sessionAfter(played(at(0, 10)), show(at(0, 11, 5))).state;
    expect(shown).toEqual({ kind: 'asleep', until: at(0, 11, 5), today: todayAt(T, 5 * MIN) });
    expect(isReadyToWake(shown, at(0, 11, 5))).toBe(true);

    const fresh = opened(at(0, 11, 6), DEF, sessionAfter(shown, wakeTap(at(0, 11, 6))).state);
    expect(fresh).toMatchObject({ kind: 'open', usedMs: 0, limitMs: 15 * MIN });
  });

  test('gives awake after a gap that ends a session with 0 used, and keeps a session of the parent out of the budget', () => {
    const empty = run(opened(at(0, 10)), [{ type: 'hide', now: at(0, 10) }, show(at(0, 11))]).state;
    expect(empty).toEqual({ kind: 'awake', today: todayAt(T), byParent: false });

    const awake = sessionAfter(session(FIRST, at(0, 9)), openNow(at(0, 9, 30))).state;
    const parentEmpty = run(opened(at(0, 9, 30), DEF, awake), [
      { type: 'hide', now: at(0, 9, 30) },
      show(at(0, 10, 30)),
    ]).state;
    expect(parentEmpty).toEqual({ kind: 'awake', today: todayAt(T, 15 * MIN), byParent: true });
  });

  test('keeps a session open at a show before the next day start when the budget is used', () => {
    const third = run(
      opened(at(0, 13), DEF, sessionAfter(session(session(FIRST, at(0, 9)), at(0, 11)), wakeTap(at(0, 13))).state),
      [...ticks(at(0, 13), at(0, 13, 15)), { type: 'hide', now: at(0, 13, 15) }, show(at(0, 15))]
    ).state;

    expect(third).toMatchObject({ kind: 'open', hiddenAt: null, today: todayAt(T, 45 * MIN) });
    expect(sessionAfter(third, levelStart(at(0, 15))).isLast).toBe(true);
  });

  test('near the stop time, keeps the session open at a show before the stop time plus L, with the last level', () => {
    const shown = sessionAfter(played(at(0, 19, 30)), show(at(0, 20, 5) - 1)).state;
    expect(shown).toMatchObject({ kind: 'open', hiddenAt: null });

    const list = sessionAfter(shown, listOpen(at(0, 20, 5) - 1));
    expect(list.state).toMatchObject({ shownStage: 'sunset' });
    expect(sessionAfter(list.state, levelStart(at(0, 20, 5) - 1)).isLast).toBe(true);
  });

  test('near the stop time, ends the session at a show at or after the stop time plus L', () => {
    const shown = sessionAfter(played(at(0, 19, 30)), show(at(0, 20, 5))).state;

    expect(shown).toEqual({ kind: 'asleep', until: at(1, 5), today: todayAt(T, 5 * MIN) });
  });

  test('gives awake at a show after the stop time plus L for a session with 0 used, and a title-show then sleeps', () => {
    const empty = run(opened(at(0, 19, 30)), [{ type: 'hide', now: at(0, 19, 30) }, show(at(0, 21))]).state;
    expect(empty).toEqual({ kind: 'awake', today: todayAt(T), byParent: false });

    expect(untilOf(sessionAfter(empty, titleShow(at(0, 21))).state)).toBe(at(1, 5));
  });

  test('ends a session at a show in a later play day, with the rest time over and 0 used', () => {
    const shown = sessionAfter(played(at(0, 10)), show(at(1, 9))).state;

    expect(shown).toMatchObject({ kind: 'asleep', today: todayAt(at(1, 9)) });
    expect(isReadyToWake(shown, at(1, 9))).toBe(true);
  });

  test('keeps a session that the parent opened open after the stop time, and ends it in a later play day', () => {
    const hidden = played(at(0, 21), DEF, PARENT_EVENING);

    expect(sessionAfter(hidden, show(at(0, 23))).state).toMatchObject({ kind: 'open', hiddenAt: null });
    const shown = sessionAfter(hidden, show(at(1, 6))).state;
    expect(shown.kind).toBe('asleep');
    expect(isReadyToWake(shown, at(1, 6))).toBe(true);
  });

  test('ends a session of the parent from before 5:00 at the day start, also in the rest time', () => {
    const hidden = played(at(1, 4, 25), DEF, PARENT_EVENING);

    expect(sessionAfter(hidden, show(at(1, 5, 10))).state).toMatchObject({ kind: 'asleep', until: at(1, 5) });
  });

  test('never ends a session for time in the visible workshop or in the parent area', () => {
    const idle = run(opened(T), [...ticks(T, T + MIN), { type: 'count-stop', now: T + MIN }, listOpen(T + 8 * H)]);

    expect(idle).toMatchObject({ step: null, state: { kind: 'open', usedMs: MIN, shownStage: 'day' } });
  });
});

describe('the restore of the stored state', () => {
  test('applies the gap rule with the stored time of the hide, after a kill', () => {
    const hidden = run(opened(T), [...ticks(T, T + MIN), { type: 'hide', now: T + MIN }]).state;

    expect(reloaded(hidden, T + 30 * MIN)).toMatchObject({ kind: 'open', usedMs: MIN, hiddenAt: null });
    expect(reloaded(hidden, T + H + MIN)).toEqual({ kind: 'asleep', until: T + H + MIN, today: todayAt(T, MIN) });
    expect(reloaded(hidden, at(1, 8))).toMatchObject({ kind: 'asleep', today: todayAt(at(1, 8)) });
  });

  test('never counts the gap as play time', () => {
    const counting = run(opened(T), ticks(T, T + MIN)).state;
    const restored = reloaded(counting, T + MIN + 30 * S);

    expect(usedOf(run(restored, [{ type: 'tick', now: T + MIN + 40 * S }]).state)).toBe(MIN);
    expect(
      usedOf(
        run(restored, [
          { type: 'count-start', now: T + 2 * MIN },
          { type: 'tick', now: T + 2 * MIN + 15 * S },
        ]).state
      )
    ).toBe(MIN + 15 * S);
  });

  describe('with a record of the last level', () => {
    const lastLevel = run(opened(T, { ...DEF, minutes: 5 }), [
      ...ticks(T, T + 15 * S),
      listOpen(T + 15 * S),
      { type: 'count-stop', now: T + 15 * S },
      levelStart(T + H),
    ]);

    test('gives the asleep state, so a reload never gives one more level', () => {
      expect(lastLevel.isLast).toBe(true);
      expect(reloaded(lastLevel.state, T + H + 100 * S)).toEqual({
        kind: 'asleep',
        until: T + 2 * H + 100 * S,
        today: todayAt(T, 15 * S),
      });
    });

    test('takes the start of the last level plus L as the goodbye time, when that is earlier than the restore', () => {
      expect(untilOf(reloaded(lastLevel.state, T + 5 * H))).toBe(T + 2 * H + LEVEL_ALLOWANCE_MS);
    });
  });

  test('keeps the shown stage, which never goes back inside a session', () => {
    const stored = { ...storedSession(run(opened(T), ticks(T, T + MIN)).state), shownStage: 'sunset' };
    const answer = sessionAfter(restoreSession(stored, T + MIN, dayOf(T)), listOpen(T + MIN, TEN));

    expect(answer).toMatchObject({ step: null, state: { shownStage: 'sunset' } });
  });

  test('cuts an asleep-until more than 24 h ahead to now + 24 h, and counts a time of a hide later than now as now', () => {
    const asleep = storedSession({ kind: 'asleep', until: T + 40 * H, today: todayAt(T, MIN) });
    expect(restoreSession(asleep, T, dayOf(T))).toEqual({ kind: 'asleep', until: T + 24 * H, today: todayAt(T, MIN) });

    const hidden = storedSession({ ...run(opened(T), ticks(T, T + MIN)).state, hiddenAt: T + 5 * H } as SessionState);
    expect(restoreSession(hidden, T + MIN, dayOf(T))).toMatchObject({ kind: 'open', hiddenAt: null });
  });

  test('restores the time used of an earlier play day as 0 used', () => {
    expect(reloaded(awakeWith(45 * MIN), at(1, 8))).toEqual({
      kind: 'awake',
      today: todayAt(at(1, 8)),
      byParent: false,
    });
  });

  test('gives the awake state for a damaged or unknown state, and never throws', () => {
    const open = storedSession(run(opened(T), ticks(T, T + MIN)).state);
    const damaged: unknown[] = [
      undefined,
      null,
      'open',
      42,
      [],
      {},
      { ...open, version: 0 },
      { ...open, kind: 'closed' },
      { ...open, usedMs: '60000' },
      { ...open, limitMs: 0 },
      { ...open, limitMs: Number.NaN },
      { ...open, settings: { minutes: 10, perDay: 3 } },
      { ...open, settings: { ...DEF, stopMinutes: 1201 } },
      { ...open, shownStage: 'night' },
      { ...open, today: { start: 'x', usedMs: 0 } },
      { ...open, today: { start: 0, usedMs: -1 } },
      { ...open, today: null },
      { version: 1, kind: 'asleep', until: null, today: todayAt(T) },
      { version: 1, kind: 'awake', today: todayAt(T), byParent: 'yes' },
      { ...open, lastLevel: { startedAt: 'soon' } },
      { ...open, version: 2 },
    ];

    for (const stored of damaged) {
      expect(restoreSession(stored, T, dayOf(T))).toEqual({ kind: 'awake', today: todayAt(T), byParent: false });
    }
  });
});

describe('the restore of the stored settings', () => {
  test('keeps valid settings through the JSON of localStorage', () => {
    const settings: SessionSettings = { minutes: 25, dayMinutes: 60, restMinutes: 90, stopMinutes: 1110 };

    expect(restoreSettings(JSON.parse(JSON.stringify(storedSettings(settings))))).toEqual(settings);
  });

  test('gives the defaults of 15 minutes, 45 minutes a day, a rest time of 1 h, and a stop at 20:00 for no settings', () => {
    expect(DEFAULT_SESSION_SETTINGS).toEqual({ minutes: 15, dayMinutes: 45, restMinutes: 60, stopMinutes: 1200 });
    for (const stored of [undefined, null, 'ten', [], {}, { version: 1 }]) {
      expect(restoreSettings(stored)).toEqual(DEFAULT_SESSION_SETTINGS);
    }
  });

  test('gives the defaults for the settings of any other version', () => {
    const settings: SessionSettings = { minutes: 25, dayMinutes: 60, restMinutes: 90, stopMinutes: 1110 };

    expect(restoreSettings(settings)).toEqual(DEFAULT_SESSION_SETTINGS);
    expect(restoreSettings({ ...storedSettings(settings), version: 2 })).toEqual(DEFAULT_SESSION_SETTINGS);
  });

  test('gives the default only for the damaged field', () => {
    const stored = storedSettings({ minutes: 5, dayMinutes: 90, restMinutes: 30, stopMinutes: 1260 });

    expect(restoreSettings({ ...stored, dayMinutes: 50 })).toEqual({
      minutes: 5,
      dayMinutes: 45,
      restMinutes: 30,
      stopMinutes: 1260,
    });
    expect(restoreSettings({ ...stored, restMinutes: 45, stopMinutes: '20:00' })).toEqual({
      minutes: 5,
      dayMinutes: 90,
      restMinutes: 60,
      stopMinutes: 1200,
    });
  });
});

describe('the status line of the parent area', () => {
  test('gives the minutes used today, and the minutes used and the limit of an open session', () => {
    const first = session(FIRST, at(0, 9));
    const open = run(opened(at(0, 11), TEN, sessionAfter(first, wakeTap(at(0, 11))).state), [
      ...ticks(at(0, 11), at(0, 11, 6) + 30 * S),
    ]).state;

    expect(parentStatus(open, { now: at(0, 11, 6) + 30 * S, day: dayOf(at(0, 11)), settings: DEF })).toEqual({
      kind: 'open',
      usedTodayMinutes: 21,
      dayMinutes: 45,
      byParent: false,
      usedMinutes: 6,
      limitMinutes: 10,
    });
  });

  test('gives the minutes up to now, also between two ticks', () => {
    const open = run(opened(T, DEF), ticks(T, T + 50 * S)).state;

    expect(parentStatus(open, { now: T + MIN, day: dayOf(T), settings: DEF })).toMatchObject({
      usedTodayMinutes: 1,
      usedMinutes: 1,
    });
  });

  test('does not add the minutes of a session that the parent opened to the minutes used today', () => {
    const awake = sessionAfter(session(FIRST, at(0, 9)), openNow(at(0, 10))).state;
    const open = run(opened(at(0, 10), DEF, awake), ticks(at(0, 10), at(0, 10, 3))).state;

    expect(parentStatus(open, { now: at(0, 10, 3), day: dayOf(at(0, 10)), settings: DEF })).toMatchObject({
      usedTodayMinutes: 15,
      usedMinutes: 3,
      byParent: true,
    });
  });

  test('gives the minutes used today while the professor is awake, and 0 in a new play day', () => {
    const awake = sessionAfter(session(FIRST, at(0, 9)), wakeTap(at(0, 11))).state;

    expect(
      parentStatus(awake, { now: at(0, 11), day: dayOf(at(0, 11)), settings: { ...DEF, dayMinutes: 60 } })
    ).toEqual({
      kind: 'awake',
      usedTodayMinutes: 15,
      dayMinutes: 60,
    });
    expect(parentStatus(awake, { now: at(1, 6), day: dayOf(at(1, 6)), settings: DEF })).toMatchObject({
      usedTodayMinutes: 0,
    });
  });

  test('gives the minutes that the professor still sleeps, and rest-time-over after the rest time', () => {
    const asleep = session(FIRST, at(0, 9));

    expect(parentStatus(asleep, { now: at(0, 9, 35), day: dayOf(at(0, 9)), settings: DEF })).toEqual({
      kind: 'asleep',
      usedTodayMinutes: 15,
      dayMinutes: 45,
      minutesLeft: 40,
      untilDayStart: false,
    });
    expect(parentStatus(asleep, { now: at(0, 9, 35) - 30 * S, day: dayOf(at(0, 9)), settings: DEF })).toMatchObject({
      minutesLeft: 41,
    });
    expect(parentStatus(asleep, { now: at(0, 10, 15), day: dayOf(at(0, 9)), settings: DEF })).toEqual({
      kind: 'rest-time-over',
      usedTodayMinutes: 15,
      dayMinutes: 45,
    });
  });

  test('tells when the professor sleeps until the next day start', () => {
    const night = sessionAfter(FIRST, titleShow(at(0, 21))).state;

    expect(parentStatus(night, { now: at(0, 21), day: dayOf(at(0, 21)), settings: DEF })).toEqual({
      kind: 'asleep',
      usedTodayMinutes: 0,
      dayMinutes: 45,
      minutesLeft: 480,
      untilDayStart: true,
    });
  });
});
