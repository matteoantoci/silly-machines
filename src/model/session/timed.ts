import { quietLeft } from './last-level';
import { lastStartOf } from './time';
import type { Open, SessionState, SessionTime } from './types';

const endOfTheQuiet = ({ lastLevel, countingSince }: Open): number | null =>
  lastLevel === null || lastLevel.isRunning || countingSince === null ? null : countingSince + quietLeft(lastLevel);

const changeOf = (state: SessionState, { day, settings }: SessionTime): number | null => {
  if (state.kind === 'asleep') {
    return state.until;
  }
  if (state.kind === 'open') {
    return endOfTheQuiet(state);
  }
  return state.byParent ? null : lastStartOf(day, settings) + 1;
};

export const nextChangeAt = (state: SessionState, time: SessionTime): number | null => {
  const at = changeOf(state, time);
  return at !== null && time.now < at ? at : null;
};
