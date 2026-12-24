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
  const { phase, stop, menu, placement, quietSince } = state;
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
  if (empty !== -1) {
    return { kind: 'gap', gap: empty, since: quietSince };
  }
  const since = quietSince + (isRunAlready(state) ? QUIET_SECONDS : 0);
  return now < since ? null : { kind: 'go', since };
};
