import { run, type Run } from './run';
import type { Level, Point } from './level';

const LOOKS_PER_SECOND = 60;
const LEAVES = 3;
const DOT_STEP = 15;
const WISH_MIDDLE = 24;

const distance = (one: Point, two: Point): number => Math.hypot(one.x - two.x, one.y - two.y);

const pathOf = ({ positionsAt, wonAt, seconds }: Run, { wish }: Level, mover: string): readonly Point[] =>
  Array.from({ length: Math.ceil((wonAt ?? seconds) * LOOKS_PER_SECOND) + 1 }, (_, i) => {
    const { x, y } = positionsAt(i / LOOKS_PER_SECOND)[mover] ?? { x: 0, y: 0 };
    return { x, y: mover === wish ? y - WISH_MIDDLE : y };
  });

const leavesAt = (path: readonly Point[]): number =>
  Math.max(
    0,
    path.findIndex((point) => distance(point, path[0] ?? point) > LEAVES)
  );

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
  const { lesson, solutions } = level;
  const [solution] = solutions;
  if (!lesson || !solution) {
    return [];
  }
  const won = run(level, solution);
  const paths = lesson.way.map((mover) => pathOf(won, level, mover));
  const starts = paths.map(leavesAt);
  return spread(paths.flatMap((path, i) => path.slice(starts[i], starts[i + 1])));
};
