import { nameOf, type Level } from '../level';
import { findingIf, type Finding } from './fault';
import type { PlacementRun } from './motion';

const isWon = ({ run }: PlacementRun): boolean => run.wonAt !== null;

const leadsTo = ({ placement, run }: PlacementRun, winners: ReadonlySet<string>, { menu }: Level): boolean => {
  const { stoppedAt } = run;
  return stoppedAt !== null && menu.some((part) => winners.has(nameOf(placement.with(stoppedAt, part))));
};

const findStuck = (
  waiting: readonly PlacementRun[],
  open: ReadonlySet<string>,
  level: Level
): readonly PlacementRun[] => {
  const freed = waiting.filter((each) => leadsTo(each, open, level));
  if (freed.length === 0) {
    return waiting;
  }
  const names = freed.map(({ placement }) => nameOf(placement));
  return findStuck(
    waiting.filter((each) => !freed.includes(each)),
    new Set([...open, ...names]),
    level
  );
};

const checkStops = (runs: readonly PlacementRun[], winners: ReadonlySet<string>, level: Level): readonly Finding[] => {
  const failed = runs.filter((each) => !isWon(each));
  const lost = failed.filter(({ run }) => run.stoppedAt === null);
  if (lost.length > 0) {
    return lost.map(({ placement }) => ({ rule: 'stop is no gap', detail: nameOf(placement) }));
  }
  return findStuck(failed, winners, level).map(({ placement }) => ({
    rule: 'stop leads nowhere',
    detail: nameOf(placement),
  }));
};

export const checkSolutions = (runs: readonly PlacementRun[], level: Level): readonly Finding[] => {
  const listed = new Set(level.solutions.map(nameOf));
  const winners = new Set(runs.filter(isWon).map(({ placement }) => nameOf(placement)));
  return [
    ...[...listed].flatMap((name) => findingIf(!winners.has(name), 'solution fails', name)),
    ...[...winners].flatMap((name) => findingIf(!listed.has(name), 'unlisted win', name)),
    ...(winners.size === 0 ? findingIf(true, 'no solution', level.id) : checkStops(runs, winners, level)),
  ];
};
