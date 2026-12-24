import { run, type Run } from './run';
import type { Level, Point } from './level';

const LOOKS_PER_SECOND = 60;
const LEAVES = 3;
const DOT_STEP = 15;
const WISH_MIDDLE = 24;

const distance = (one: Point, two: Point): number => Math.hypot(one.x - two.x, one.y - two.y);

const pathOf = (
  { positionsAt, wonAt, seconds }: Run,
  { wish }: Level,
  stop: Level['way'][number]
): readonly Point[] => {
  if (typeof stop !== 'string') {
    return [stop];
  }
  return Array.from({ length: Math.ceil((wonAt ?? seconds) * LOOKS_PER_SECOND) + 1 }, (_, i) => {
    const { x, y } = positionsAt(i / LOOKS_PER_SECOND)[stop] ?? { x: 0, y: 0 };
    return { x, y: stop === wish ? y - WISH_MIDDLE : y };
  });
};

const leavesAt = (path: readonly Point[]): number =>
  Math.max(
    0,
    path.findIndex((point) => distance(point, path[0] ?? point) > LEAVES)
  );

const nearestTo = (target: Point | undefined, path: readonly Point[]): number => {
  if (!target) {
    return path.length;
  }
  const distances = path.map((point) => distance(point, target));
  return distances.indexOf(Math.min(...distances)) + 1;
};

const dotsBetween = (from: Point, to: Point): readonly Point[] => {
  const count = Math.floor(distance(from, to) / DOT_STEP);
  return Array.from({ length: count }, (_, i) => {
    const share = (i + 1) / count;
    return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
  });
};

const spread = ([first, ...points]: readonly Point[]): readonly Point[] => {
  const dots = first ? [first] : [];
  for (const point of points) {
    dots.push(...dotsBetween(dots.at(-1) ?? point, point));
  }
  return dots;
};

export const wayOf = (level: Level): readonly Point[] => {
  const [solution] = level.solutions;
  if (!solution) {
    return [];
  }
  const won = run(level, solution);
  const paths = level.way.map((stop) => pathOf(won, level, stop));
  return spread(paths.flatMap((path, i) => path.slice(leavesAt(path), nearestTo(paths[i + 1]?.[0], path))));
};
