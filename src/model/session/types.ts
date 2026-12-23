export const SESSION_MINUTES = [5, 10, 15, 20, 25, 30] as const;
export const DAY_MINUTES = [15, 30, 45, 60, 75, 90] as const;
export const REST_MINUTES = [30, 60, 90, 120] as const;
export const STOP_MINUTES = [1080, 1110, 1140, 1170, 1200, 1230, 1260] as const;

export const DAY_START_MINUTES = 300;

export interface SessionSettings {
  readonly minutes: (typeof SESSION_MINUTES)[number];
  readonly dayMinutes: (typeof DAY_MINUTES)[number];
  readonly restMinutes: (typeof REST_MINUTES)[number];
  readonly stopMinutes: (typeof STOP_MINUTES)[number];
}

export const DEFAULT_SESSION_SETTINGS: SessionSettings = {
  minutes: 15,
  dayMinutes: 45,
  restMinutes: 60,
  stopMinutes: 1200,
};

export interface PlayDay {
  readonly start: number;
  readonly stop: number;
  readonly next: number;
}

export interface Today {
  readonly start: number;
  readonly usedMs: number;
}

export const SUN_STAGES = ['day', 'afternoon', 'sunset'] as const;

export type SunStage = (typeof SUN_STAGES)[number];

export interface SunStep {
  readonly from: SunStage;
  readonly to: SunStage;
}

export interface LevelTime {
  readonly endsAtUsedMs: number;
  readonly endsAt: number | null;
  readonly quietMs: number;
  readonly isRunning: boolean;
  readonly hasRunInOvertime: boolean;
}

export interface LastLevel {
  readonly startedAt: number;
}

export interface Open {
  readonly kind: 'open';
  readonly settings: SessionSettings;
  readonly limitMs: number;
  readonly byParent: boolean;
  readonly usedMs: number;
  readonly shownStage: SunStage;
  readonly countingSince: number | null;
  readonly hiddenAt: number | null;
  readonly level: LevelTime | null;
  readonly lastLevel: LastLevel | null;
  readonly today: Today;
}

export interface Asleep {
  readonly kind: 'asleep';
  readonly until: number;
  readonly today: Today;
}

export interface Awake {
  readonly kind: 'awake';
  readonly today: Today;
  readonly byParent: boolean;
}

export type SessionState = Awake | Open | Asleep;

export interface SessionTime {
  readonly now: number;
  readonly day: PlayDay;
  readonly settings: SessionSettings;
}

type Timed<Type extends string> = Type extends string ? { readonly type: Type; readonly now: number } : never;

type InPlayDay<Type extends string> = Timed<Type> & { readonly day: PlayDay };

type WithSettings<Type extends string> = InPlayDay<Type> & { readonly settings: SessionSettings };

export type CountEvent = Timed<'count-start' | 'count-stop' | 'tick' | 'hide'> | InPlayDay<'show'>;

export type LevelEvent = Timed<'press' | 'run-start' | 'run-end'>;

export type SessionEvent =
  | CountEvent
  | LevelEvent
  | WithSettings<'list-open' | 'title-show'>
  | InPlayDay<'level-start' | 'goodbye' | 'open-now' | 'wake-tap'>;

export interface SessionAnswer {
  readonly state: SessionState;
  readonly step: SunStep | null;
  readonly isLast: boolean;
}

interface UsedToday {
  readonly usedTodayMinutes: number;
  readonly dayMinutes: number;
}

export type SessionStatus = UsedToday &
  (
    | { readonly kind: 'awake' }
    | {
        readonly kind: 'open';
        readonly byParent: boolean;
        readonly usedMinutes: number;
        readonly limitMinutes: number;
      }
    | { readonly kind: 'asleep'; readonly minutesLeft: number; readonly untilDayStart: boolean }
    | { readonly kind: 'rest-time-over' }
  );

export const MINUTE_MS = 60_000;

export const LEVEL_ALLOWANCE_MS = 5 * MINUTE_MS;

export const DAY_MS = 24 * 60 * MINUTE_MS;
