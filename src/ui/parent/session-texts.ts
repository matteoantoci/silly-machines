import { DAY_START_MINUTES, lastStartMinutes, type SessionSettings, type SessionStatus } from '../../model/session';

export const spanText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
};

export const clockText = (minutes: number): string =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

export const isProfessorAsleep = ({ kind }: SessionStatus): boolean => kind === 'asleep' || kind === 'rest-time-over';

const stateText = (status: SessionStatus): string => {
  if (status.kind === 'awake') {
    return 'the professor is awake';
  }
  if (status.kind === 'rest-time-over') {
    return 'the next tap wakes the professor';
  }
  if (status.kind === 'open') {
    return `${status.usedMinutes} of ${status.limitMinutes} in this session${status.byParent ? ', which you opened' : ''}`;
  }
  return status.untilDayStart
    ? `the professor sleeps until ${clockText(DAY_START_MINUTES)}`
    : `the professor sleeps for ${spanText(status.minutesLeft)} more`;
};

export const statusLine = (status: SessionStatus): string =>
  `${status.usedTodayMinutes} of ${status.dayMinutes} minutes used today · ${stateText(status)}`;

export const planLine = (settings: SessionSettings): string =>
  `Up to ${settings.dayMinutes} minutes a day, in sessions of up to ${settings.minutes} minutes, ` +
  `with at least ${spanText(settings.restMinutes)} between sessions. ` +
  `The last session starts at ${clockText(lastStartMinutes(settings))}.`;
