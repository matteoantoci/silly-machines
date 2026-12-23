import type { Positions } from '../run';
import type { LevelState } from './state';

export const RESET_SECONDS = 0.5;

export const startReset = (state: LevelState, now: number, runsAgain: boolean): LevelState => ({
  ...state,
  phase: { kind: 'reset', startedAt: now, from: state.run.positionsAt(state.run.seconds), runsAgain },
});

const shortTurn = (turn: number): number => Math.atan2(Math.sin(turn), Math.cos(turn));

export const mixPositions = (from: Positions, to: Positions, progress: number): Positions => {
  const u = Math.min(1, Math.max(0, progress));
  const share = u * u * (3 - 2 * u);
  return Object.fromEntries(
    Object.entries(to).map(([id, end]) => {
      const start = from[id] ?? end;
      const angle = start.angle + shortTurn(end.angle - start.angle) * share;
      return [id, { x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share, angle }];
    })
  );
};
