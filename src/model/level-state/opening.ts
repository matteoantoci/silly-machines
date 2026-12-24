import type { LevelState } from './state';

export const OPENING_SECONDS = 2.8;

export const showWish = (state: LevelState, now: number): LevelState => ({
  ...state,
  phase: { kind: 'opening', startedAt: now },
});

export const startBuilding = (state: LevelState, now: number): LevelState => ({
  ...state,
  phase: { kind: 'build' },
  quietSince: now,
  buildingSince: now,
});
