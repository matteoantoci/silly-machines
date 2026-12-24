import type { LevelState } from './state';

const QUIET_SECONDS = 8;

export type Hint =
  | { readonly kind: 'gap'; readonly gap: number; readonly since: number }
  | { readonly kind: 'go'; readonly since: number };

const isRunAlready = ({ lastRun, placement }: LevelState): boolean =>
  lastRun?.placement.every((part, i) => part === placement[i]) ?? false;

export const stopIn = ({ lastRun, placement }: LevelState): number | null => {
  const stop = lastRun?.stop ?? null;
  return stop !== null && lastRun?.placement[stop] === placement[stop] ? stop : null;
};

export const hintNow = (state: LevelState, now: number): Hint | null => {
  const { level, phase, stop, menu, placement, quietSince } = state;
  if (phase.kind !== 'build') {
    return null;
  }
  if (stop !== null) {
    return { kind: 'gap', gap: stop, since: quietSince };
  }
  if (menu !== null) {
    return null;
  }
  const empty = placement.indexOf(null);
  if (empty === -1 && !isRunAlready(state)) {
    return { kind: 'go', since: quietSince };
  }
  const since = quietSince + (level.lesson && empty !== -1 ? 0 : QUIET_SECONDS);
  if (now < since) {
    return null;
  }
  return empty === -1 ? { kind: 'go', since } : { kind: 'gap', gap: empty, since };
};
