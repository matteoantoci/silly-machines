import { isGranted } from './grant';
import { sessionAfter } from './session';
import { todayIn } from './time';
import {
  DAY_MINUTES,
  DAY_MS,
  DEFAULT_SESSION_SETTINGS,
  LEVEL_ALLOWANCE_MS,
  REST_MINUTES,
  SESSION_MINUTES,
  STOP_MINUTES,
  SUN_STAGES,
  type LastLevel,
  type Open,
  type PlayDay,
  type SessionSettings,
  type SessionState,
  type Today,
} from './types';

const VERSION = 1;

type Stored<Record> = Record & { readonly version: number };
type Fields = ReadonlyMap<string, unknown>;

const oneOf = <Value>(values: readonly Value[], value: unknown): Value | undefined =>
  values.find((each) => each === value);

const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isSpan = (value: unknown): value is number => isTime(value) && value >= 0;

const fieldsOf = (value: unknown): Fields | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? new Map<string, unknown>(Object.entries(value))
    : null;

const recordOf = (stored: unknown): Fields | null => {
  const fields = fieldsOf(stored);
  return fields?.get('version') === VERSION ? fields : null;
};

const todayOf = (value: unknown): Today | null => {
  const fields = fieldsOf(value);
  const start = fields?.get('start');
  const usedMs = fields?.get('usedMs');
  return isTime(start) && isSpan(usedMs) ? { start, usedMs } : null;
};

const partOfSettings = (fields: Fields | null): Partial<SessionSettings> => {
  const minutes = oneOf(SESSION_MINUTES, fields?.get('minutes'));
  const dayMinutes = oneOf(DAY_MINUTES, fields?.get('dayMinutes'));
  const restMinutes = oneOf(REST_MINUTES, fields?.get('restMinutes'));
  const stopMinutes = oneOf(STOP_MINUTES, fields?.get('stopMinutes'));
  return {
    ...(minutes && { minutes }),
    ...(dayMinutes && { dayMinutes }),
    ...(restMinutes && { restMinutes }),
    ...(stopMinutes && { stopMinutes }),
  };
};

const settingsOf = (value: unknown): SessionSettings | null => {
  const known = partOfSettings(fieldsOf(value));
  return Object.keys(known).length === Object.keys(DEFAULT_SESSION_SETTINGS).length
    ? { ...DEFAULT_SESSION_SETTINGS, ...known }
    : null;
};

const lastLevelOf = (value: unknown): LastLevel | null | undefined => {
  if (value === null) {
    return null;
  }
  const startedAt = fieldsOf(value)?.get('startedAt');
  return isTime(startedAt) ? { startedAt } : undefined;
};

const progressOf = (fields: Fields): Pick<Open, 'limitMs' | 'usedMs' | 'byParent' | 'shownStage'> | null => {
  const limitMs = fields.get('limitMs');
  const usedMs = fields.get('usedMs');
  const byParent = fields.get('byParent');
  const shownStage = oneOf(SUN_STAGES, fields.get('shownStage'));
  return isSpan(limitMs) && limitMs > 0 && isSpan(usedMs) && typeof byParent === 'boolean' && shownStage
    ? { limitMs, usedMs, byParent, shownStage }
    : null;
};

const openOf = (fields: Fields, today: Today): Open | null => {
  const settings = settingsOf(fields.get('settings'));
  const progress = progressOf(fields);
  const hiddenAt = fields.get('hiddenAt');
  const lastLevel = lastLevelOf(fields.get('lastLevel'));
  return settings && progress && (hiddenAt === null || isTime(hiddenAt)) && lastLevel !== undefined
    ? { kind: 'open', settings, ...progress, countingSince: null, hiddenAt, level: null, lastLevel, today }
    : null;
};

const stateOf = (stored: unknown): SessionState | null => {
  const fields = recordOf(stored);
  const today = todayOf(fields?.get('today'));
  if (!fields || !today) {
    return null;
  }
  const kind = fields.get('kind');
  const byParent = fields.get('byParent');
  const until = fields.get('until');
  if (kind === 'awake' && typeof byParent === 'boolean') {
    return { kind, today, byParent };
  }
  if (kind === 'asleep' && isTime(until)) {
    return { kind, until, today };
  }
  return kind === 'open' ? openOf(fields, today) : null;
};

export const storedSession = (state: SessionState): Stored<SessionState> => ({ version: VERSION, ...state });

const restoreOpen = (open: Open, now: number, day: PlayDay): SessionState => {
  const { lastLevel, hiddenAt } = open;
  if (lastLevel) {
    const goodbyeAt = Math.min(now, lastLevel.startedAt + LEVEL_ALLOWANCE_MS);
    return sessionAfter(open, { type: 'goodbye', now: goodbyeAt, day }).state;
  }
  const hidden = { ...open, hiddenAt: hiddenAt === null ? null : Math.min(now, hiddenAt) };
  return sessionAfter(hidden, { type: 'show', now, day }).state;
};

export const restoreSession = (stored: unknown, now: number, day: PlayDay): SessionState => {
  const state = stateOf(stored);
  if (state === null) {
    return { kind: 'awake', today: { start: day.start, usedMs: 0 }, byParent: false };
  }
  if (state.kind === 'open') {
    return restoreOpen(state, now, day);
  }
  const today = todayIn(state.today, day);
  return state.kind === 'awake'
    ? { ...state, today, byParent: isGranted(state, day) }
    : { ...state, until: Math.min(state.until, now + DAY_MS), today };
};

export const storedSettings = (settings: SessionSettings): Stored<SessionSettings> => ({
  version: VERSION,
  ...settings,
});

export const restoreSettings = (stored: unknown): SessionSettings => ({
  ...DEFAULT_SESSION_SETTINGS,
  ...partOfSettings(recordOf(stored)),
});
