import type { Cue } from '../cue';
import type { Level, Placement, Point } from '../level';
import type { Positions, Run } from '../run';

export type Phase =
  | { readonly kind: 'opening'; readonly startedAt: number }
  | { readonly kind: 'build' }
  | { readonly kind: 'run'; readonly startedAt: number; readonly heardUntil: number }
  | { readonly kind: 'ended'; readonly startedAt: number }
  | {
      readonly kind: 'reset';
      readonly startedAt: number;
      readonly from: Positions;
      readonly runsAgain: boolean;
    };

interface LastRun {
  readonly placement: Placement;
  readonly stop: number | null;
}

export interface LevelState {
  readonly level: Level;
  readonly isLast: boolean;
  readonly way: readonly Point[];
  readonly placement: Placement;
  readonly run: Run;
  readonly start: Positions;
  readonly lastRun: LastRun | null;
  readonly stop: number | null;
  readonly quietSince: number;
  readonly buildingSince: number | null;
  readonly menu: { readonly gap: number; readonly openedAt: number } | null;
  readonly phase: Phase;
}

export interface Step {
  readonly state: LevelState;
  readonly cues: readonly Cue[];
}
