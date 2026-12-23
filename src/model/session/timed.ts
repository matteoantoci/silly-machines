import { isGranted } from './grant';
import { endOfTheQuiet } from './level-end';
import { lastStartOf } from './time';
import type { SessionState, SessionTime } from './types';

const changeOf = (state: SessionState, { day, settings }: SessionTime): number | null => {
  if (state.kind === 'asleep') {
    return state.until;
  }
  if (state.kind === 'open') {
    return endOfTheQuiet(state);
  }
  return isGranted(state, day) ? null : lastStartOf(day, settings) + 1;
};

export const nextChangeAt = (state: SessionState, time: SessionTime): number | null => {
  const at = changeOf(state, time);
  return at !== null && time.now < at ? at : null;
};
