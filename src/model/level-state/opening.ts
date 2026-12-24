import type { LevelState } from './state';

export const WISH_SECONDS = 2.8;

export const WAY = { ballWakes: 2.7, from: 3.3, until: 5.3, seconds: 5.6 } as const;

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
