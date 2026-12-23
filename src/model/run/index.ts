import { init } from '@dimforge/rapier2d-deterministic-compat';
import { deepestOverlap, type Overlap } from './overlap';
import { simulate, type Run } from './simulate';
import type { Level, Placement } from '../level';
import type { Positions } from './recording';

export type { Positions, Run };

export const startPhysics = (): Promise<void> => init();

export const run = (level: Level, placement: Placement): Run => simulate(level, placement, () => undefined);

export const inspectRun = (level: Level, placement: Placement): { readonly run: Run; readonly overlap: Overlap } => {
  let overlap: Overlap = { depth: 0, mover: '' };
  const inspected = simulate(level, placement, (machine) => {
    overlap = deepestOverlap(machine, overlap);
  });
  return { run: inspected, overlap };
};
