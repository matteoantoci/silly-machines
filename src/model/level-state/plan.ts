import { run } from '../run';
import type { Level, Placement } from '../level';
import type { LevelState } from './state';

export const planRun = (level: Level, placement: Placement): Pick<LevelState, 'placement' | 'run' | 'start'> => {
  const planned = run(level, placement);
  return { placement, run: planned, start: planned.positionsAt(0) };
};
