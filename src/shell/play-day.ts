import { DAY_START_MINUTES, type PlayDay } from '../model/session';

const localTime = (date: Date, days: number, minutes: number): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 0, minutes).getTime();

export const playDayOf = (now: number, stopMinutes: number): PlayDay => {
  const date = new Date(now);
  const days = now >= localTime(date, 0, DAY_START_MINUTES) ? 0 : -1;
  return {
    start: localTime(date, days, DAY_START_MINUTES),
    stop: localTime(date, days, stopMinutes),
    next: localTime(date, days + 1, DAY_START_MINUTES),
  };
};
