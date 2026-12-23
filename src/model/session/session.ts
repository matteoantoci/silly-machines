import { isGranted } from './grant';
import { levelAfter, startLastLevel, startOtherLevel } from './level-end';
import { budgetLeft, counted, lastStartOf, nextStage, stageOf, todayIn } from './time';
import {
  LEVEL_ALLOWANCE_MS,
  MINUTE_MS,
  type Asleep,
  type Awake,
  type CountEvent,
  type LevelEvent,
  type Open,
  type PlayDay,
  type SessionAnswer,
  type SessionEvent,
  type SessionState,
} from './types';

const endOf = (open: Open, endAt: number, day: PlayDay): Asleep => {
  const today = todayIn(open.today, day);
  if (endAt < day.start) {
    return { kind: 'asleep', until: day.start, today };
  }
  const rested = endAt + open.settings.restMinutes * MINUTE_MS;
  const isLate = budgetLeft(today, open.settings) <= 0 || rested > lastStartOf(day, open.settings);
  return { kind: 'asleep', until: isLate ? day.next : rested, today };
};

const endAtShow = (open: Open, asleep: Asleep, byParent: boolean): SessionState =>
  open.usedMs > 0 ? asleep : { kind: 'awake', today: asleep.today, byParent };

const afterGap = (open: Open, now: number, day: PlayDay): SessionState => {
  if (open.hiddenAt === null) {
    return open;
  }
  const end = endOf(open, open.hiddenAt, day);
  const isUntilNextDay = end.until === day.next;
  if (!isUntilNextDay && now >= end.until) {
    return endAtShow(open, end, open.byParent && open.hiddenAt >= day.start);
  }
  if (isUntilNextDay && !open.byParent && now >= day.stop + LEVEL_ALLOWANCE_MS) {
    return endAtShow(open, end, false);
  }
  return { ...open, hiddenAt: null };
};

const countAfter = (open: Open, event: CountEvent): SessionState => {
  if (event.type === 'count-start') {
    return open.hiddenAt === null ? { ...open, countingSince: event.now } : open;
  }
  if (event.type === 'count-stop') {
    return { ...open, countingSince: null };
  }
  if (event.type === 'hide') {
    return { ...open, countingSince: null, hiddenAt: event.now };
  }
  return event.type === 'show' ? afterGap(open, event.now, event.day) : open;
};

const answer = (state: SessionState): SessionAnswer => ({ state, step: null, isLast: false });

const listOpened = (open: Open, now: number, day: PlayDay): SessionAnswer => {
  const stage = nextStage(open, now, day);
  return {
    state: { ...open, shownStage: stage, countingSince: open.countingSince ?? now, level: null },
    step: stage === open.shownStage ? null : { from: open.shownStage, to: stage },
    isLast: false,
  };
};

const levelStarted = (open: Open, now: number, day: PlayDay): SessionAnswer => {
  const isLast = open.shownStage === 'sunset' || open.usedMs >= open.limitMs || (!open.byParent && now >= day.stop);
  return {
    state: isLast
      ? { ...open, level: startLastLevel(open), lastLevel: { startedAt: now } }
      : { ...open, level: startOtherLevel(open, day) },
    step: null,
    isLast,
  };
};

const inLevel = (open: Open, event: LevelEvent): Open =>
  open.level ? { ...open, level: levelAfter(open.level, event, open.usedMs) } : open;

type ScreenEvent = Exclude<SessionEvent, CountEvent>;

const COUNT_EVENTS: ReadonlySet<string> = new Set<CountEvent['type']>([
  'count-start',
  'count-stop',
  'tick',
  'hide',
  'show',
]);

const isCountEvent = (event: SessionEvent): event is CountEvent => COUNT_EVENTS.has(event.type);

const screenAfter = (open: Open, event: ScreenEvent): SessionAnswer => {
  if (event.type === 'list-open') {
    return listOpened(open, event.now, event.day);
  }
  if (event.type === 'level-start') {
    return levelStarted(open, event.now, event.day);
  }
  if (event.type === 'goodbye') {
    return answer(endOf(open, event.now, event.day));
  }
  const isForTheNight = event.type === 'open-now' || event.type === 'wake-tap' || event.type === 'title-show';
  return answer(isForTheNight ? open : inLevel(open, event));
};

const openAfter = (open: Open, event: SessionEvent): SessionAnswer =>
  isCountEvent(event) ? answer(countAfter(open, event)) : screenAfter(open, event);

const awakeAfter = (awake: Awake, event: SessionEvent): SessionState => {
  if (event.type !== 'list-open' && event.type !== 'title-show') {
    return awake;
  }
  const { now, day, settings } = event;
  const byParent = isGranted(awake, day);
  const today = todayIn(awake.today, day);
  const left = budgetLeft(today, settings);
  if (!byParent && (left <= 0 || now > lastStartOf(day, settings))) {
    return { kind: 'asleep', until: day.next, today };
  }
  if (event.type === 'title-show') {
    return awake;
  }
  const minutesMs = settings.minutes * MINUTE_MS;
  const open: Open = {
    kind: 'open',
    settings,
    limitMs: byParent ? minutesMs : Math.min(minutesMs, left),
    byParent,
    usedMs: 0,
    shownStage: 'day',
    countingSince: now,
    hiddenAt: null,
    level: null,
    lastLevel: null,
    today,
  };
  return { ...open, shownStage: stageOf(open, now, day) };
};

export const isReadyToWake = (state: SessionState, now: number): boolean =>
  state.kind === 'asleep' && now >= state.until;

const asleepAfter = (asleep: Asleep, event: SessionEvent): SessionState => {
  if (event.type === 'open-now') {
    return { kind: 'awake', today: todayIn(asleep.today, event.day), byParent: true };
  }
  if (event.type === 'wake-tap' && isReadyToWake(asleep, event.now)) {
    return { kind: 'awake', today: todayIn(asleep.today, event.day), byParent: false };
  }
  return asleep;
};

export const sessionAfter = (state: SessionState, event: SessionEvent): SessionAnswer => {
  if (state.kind === 'open') {
    return openAfter(counted(state, event.now), event);
  }
  return answer(state.kind === 'awake' ? awakeAfter(state, event) : asleepAfter(state, event));
};
