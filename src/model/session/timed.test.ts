import { describe, expect, test } from 'vitest';
import { DEFAULT_SESSION_SETTINGS, lastStartMinutes, nextChangeAt, sessionAfter } from './index';
import type { PlayDay, SessionSettings, SessionState, SessionTime } from './index';

const MIN = 60_000;
const H = 60 * MIN;
const DAY = 24 * H;
const DEF: SessionSettings = DEFAULT_SESSION_SETTINGS;

const at = (day: number, hours: number, minutes = 0): number => day * DAY + hours * H + minutes * MIN;

const dayOf = (now: number, settings: SessionSettings): PlayDay => {
  const day = Math.floor((now - 5 * H) / DAY);
  return { start: at(day, 5), stop: day * DAY + settings.stopMinutes * MIN, next: at(day + 1, 5) };
};

const timeAt = (now: number, settings: SessionSettings = DEF): SessionTime => ({
  now,
  day: dayOf(now, settings),
  settings,
});

const today = { start: at(0, 5), usedMs: 0 };
const awake: SessionState = { kind: 'awake', today, byParent: false };

describe('the next change by time alone', () => {
  test('ends the rest time at the asleep-until', () => {
    const asleep: SessionState = { kind: 'asleep', until: at(0, 11), today };
    expect(nextChangeAt(asleep, timeAt(at(0, 10)))).toBe(at(0, 11));
    expect(nextChangeAt(asleep, timeAt(at(0, 11)))).toBeNull();
  });

  test('ends the last start time 1 ms after it, and then the professor sleeps until the next day start', () => {
    expect(nextChangeAt(awake, timeAt(at(0, 10)))).toBe(at(0, 19, 45) + 1);
    const before = { type: 'title-show', ...timeAt(at(0, 19, 45)) } as const;
    const after = { type: 'title-show', ...timeAt(at(0, 19, 45) + 1) } as const;
    expect(sessionAfter(awake, before).state).toBe(awake);
    expect(sessionAfter(awake, after).state).toEqual({ kind: 'asleep', until: at(1, 5), today });
    expect(nextChangeAt(awake, timeAt(at(0, 19, 45) + 1))).toBeNull();
  });

  test('takes the last start time from the current settings', () => {
    const settings: SessionSettings = { ...DEF, minutes: 30, stopMinutes: 1140 };
    expect(nextChangeAt(awake, timeAt(at(0, 10), settings))).toBe(at(0, 18, 30) + 1);
  });

  test('has no change for a session of the parent, nor before the last level of an open session', () => {
    expect(nextChangeAt({ ...awake, byParent: true }, timeAt(at(0, 10)))).toBeNull();
    expect(nextChangeAt({ ...awake, byParent: true }, timeAt(at(1, 10)))).toBe(at(1, 19, 45) + 1);
    const open = sessionAfter(awake, { type: 'list-open', ...timeAt(at(0, 10)) }).state;
    expect(open.kind).toBe('open');
    expect(nextChangeAt(open, timeAt(at(0, 10)))).toBeNull();
  });
});

describe('the last start time as a clock time', () => {
  test('is the stop time minus the minutes of a session', () => {
    expect(lastStartMinutes(DEF)).toBe(1185);
    expect(lastStartMinutes({ ...DEF, minutes: 30, stopMinutes: 1080 })).toBe(1050);
  });
});
