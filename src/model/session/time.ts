import { levelAfterStep } from './level-end';
import {
  LEVEL_ALLOWANCE_MS,
  MINUTE_MS,
  SUN_STAGES,
  type Open,
  type PlayDay,
  type SessionSettings,
  type SunStage,
  type Today,
} from './types';

const LONGEST_STEP_MS = MINUTE_MS;

export const counted = (open: Open, now: number): Open => {
  const { countingSince, usedMs, today, level, byParent } = open;
  if (countingSince === null) {
    return open;
  }
  const step = now - countingSince;
  const added = step >= 0 && step <= LONGEST_STEP_MS ? step : 0;
  const usedNowMs = usedMs + added;
  return {
    ...open,
    usedMs: usedNowMs,
    countingSince: now,
    today: byParent ? today : { ...today, usedMs: today.usedMs + added },
    level: level && levelAfterStep(level, { usedMs: usedNowMs, addedMs: added, now }),
  };
};

export const todayIn = (today: Today, day: PlayDay): Today =>
  today.start === day.start ? today : { start: day.start, usedMs: 0 };

export const budgetLeft = (today: Today, settings: SessionSettings): number =>
  settings.dayMinutes * MINUTE_MS - today.usedMs;

export const lastStartOf = (day: PlayDay, { minutes }: SessionSettings): number => day.stop - minutes * MINUTE_MS;

export const lastStartMinutes = ({ stopMinutes, minutes }: SessionSettings): number => stopMinutes - minutes;

export const stageOf = ({ usedMs, limitMs, byParent }: Open, now: number, day: PlayDay): SunStage => {
  const canPassTheStopTime = !byParent && now + LEVEL_ALLOWANCE_MS > day.stop;
  if (canPassTheStopTime || usedMs + LEVEL_ALLOWANCE_MS > limitMs) {
    return 'sunset';
  }
  return usedMs >= limitMs / 3 ? 'afternoon' : 'day';
};

export const nextStage = (open: Open, now: number, day: PlayDay): SunStage => {
  const stage = stageOf(open, now, day);
  return SUN_STAGES.indexOf(stage) > SUN_STAGES.indexOf(open.shownStage) ? stage : open.shownStage;
};
