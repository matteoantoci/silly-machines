import { PARTS, type Part } from './parts';
import type { Level, LevelId, Placement } from './level';

const VERSION = 1;

export interface Progress {
  readonly finished: readonly LevelId[];
  readonly placements: Readonly<Partial<Record<LevelId, Placement>>>;
  readonly seenParts: readonly Part[];
}

type StoredProgress = Progress & { readonly version: number };

export const FRESH_PROGRESS: Progress = { finished: [], placements: {}, seenParts: [] };

export const finishLevel = (progress: Progress, id: LevelId): Progress =>
  progress.finished.includes(id) ? progress : { ...progress, finished: [...progress.finished, id] };

export const placeParts = (progress: Progress, id: LevelId, placement: Placement): Progress => ({
  ...progress,
  placements: { ...progress.placements, [id]: placement },
});

export const newParts = ({ menu }: Level, { seenParts }: Progress): readonly Part[] =>
  menu.filter((part) => !seenParts.includes(part));

export const seePart = (progress: Progress, part: Part): Progress =>
  progress.seenParts.includes(part) ? progress : { ...progress, seenParts: [...progress.seenParts, part] };

export const storedProgress = (progress: Progress): StoredProgress => ({ version: VERSION, ...progress });

const fieldsOf = (value: unknown): ReadonlyMap<string, unknown> | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? new Map<string, unknown>(Object.entries(value))
    : null;

const listOf = (value: unknown): readonly unknown[] | null => (Array.isArray(value) ? value : null);

const isPart = (value: unknown): value is Part => typeof value === 'string' && Object.hasOwn(PARTS, value);

const fitPlacement = (stored: unknown, { gaps, menu }: Level): Placement => {
  const parts = listOf(stored) ?? [];
  return gaps.map((_, i) => menu.find((part) => part === parts[i]) ?? null);
};

export const readProgress = (stored: unknown, levels: readonly Level[]): Progress | null => {
  const fields = fieldsOf(stored);
  const finished = listOf(fields?.get('finished'));
  const placements = fieldsOf(fields?.get('placements'));
  const seenParts = listOf(fields?.get('seenParts'));
  if (fields?.get('version') !== VERSION || !finished || !placements || !seenParts) {
    return null;
  }
  return {
    finished: levels.map(({ id }) => id).filter((id) => finished.includes(id)),
    placements: Object.fromEntries(
      levels
        .filter(({ id }) => placements.has(id))
        .map((level) => [level.id, fitPlacement(placements.get(level.id), level)])
    ),
    seenParts: seenParts.filter(isPart),
  };
};
