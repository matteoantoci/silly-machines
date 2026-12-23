import { findingIf, type Finding } from './fault';
import { nameOf, type Play } from './motion';
import type { Level } from '../level';

const isWon = ({ run }: Play): boolean => run.wonAt !== null;

const leadsTo = ({ placement, run }: Play, goals: ReadonlySet<string>, { menu }: Level): boolean => {
  const { stoppedAt } = run;
  return stoppedAt !== null && menu.some((part) => goals.has(nameOf(placement.with(stoppedAt, part))));
};

const findStuck = (waiting: readonly Play[], open: ReadonlySet<string>, level: Level): readonly Play[] => {
  const freed = waiting.filter((play) => leadsTo(play, open, level));
  if (freed.length === 0) {
    return waiting;
  }
  const names = freed.map(({ placement }) => nameOf(placement));
  return findStuck(
    waiting.filter((play) => !freed.includes(play)),
    new Set([...open, ...names]),
    level
  );
};

const checkStops = (plays: readonly Play[], winners: ReadonlySet<string>, level: Level): readonly Finding[] => {
  const failed = plays.filter((play) => !isWon(play));
  const lost = failed.filter(({ run }) => run.stoppedAt === null);
  if (lost.length > 0) {
    return lost.map(({ placement }) => ({ rule: 'stop is no gap', detail: nameOf(placement) }));
  }
  return findStuck(failed, winners, level).map(({ placement }) => ({
    rule: 'stop leads nowhere',
    detail: nameOf(placement),
  }));
};

export const checkSolutions = (plays: readonly Play[], level: Level): readonly Finding[] => {
  const listed = new Set(level.solutions.map(nameOf));
  const winners = new Set(plays.filter(isWon).map(({ placement }) => nameOf(placement)));
  return [
    ...[...listed].flatMap((name) => findingIf(!winners.has(name), 'solution fails', name)),
    ...[...winners].flatMap((name) => findingIf(!listed.has(name), 'unlisted win', name)),
    ...(winners.size === 0 ? findingIf(true, 'no solution', level.id) : checkStops(plays, winners, level)),
  ];
};
