import type { LevelState } from './state';

export const canGo = ({ level, placement, stop, phase }: LevelState): boolean =>
  !level.lesson || (stop === null && phase.kind !== 'run' && phase.kind !== 'reset' && !placement.includes(null));
