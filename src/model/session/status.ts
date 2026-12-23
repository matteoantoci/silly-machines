import { counted, todayIn } from './time';
import { MINUTE_MS, type SessionState, type SessionStatus, type SessionTime } from './types';

const inMinutes = (ms: number): number => Math.floor(ms / MINUTE_MS);

export const parentStatus = (state: SessionState, { now, day, settings }: SessionTime): SessionStatus => {
  const current = state.kind === 'open' ? counted(state, now) : state;
  const { dayMinutes } = current.kind === 'open' ? current.settings : settings;
  const used = { usedTodayMinutes: inMinutes(todayIn(current.today, day).usedMs), dayMinutes };
  if (current.kind === 'awake') {
    return { kind: 'awake', ...used };
  }
  if (current.kind === 'open') {
    const { byParent, usedMs, limitMs } = current;
    return {
      kind: 'open',
      ...used,
      byParent,
      usedMinutes: inMinutes(usedMs),
      limitMinutes: Math.ceil(limitMs / MINUTE_MS),
    };
  }
  if (now >= current.until) {
    return { kind: 'rest-time-over', ...used };
  }
  return {
    kind: 'asleep',
    ...used,
    minutesLeft: Math.ceil((current.until - now) / MINUTE_MS),
    untilDayStart: current.until === day.next,
  };
};
