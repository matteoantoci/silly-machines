import { checkLayout } from './layout';
import { play } from './motion';
import { checkSolutions } from './solutions';
import type { Level, Placement } from '../level';
import type { Fault } from './fault';

const LEVELS_PER_PLACE = 12;

const placementsOf = ({ menu, gaps }: Level): readonly Placement[] => {
  let placements: readonly Placement[] = [[]];
  for (const _ of gaps) {
    placements = placements.flatMap((placement) => [null, ...menu].map((part) => placement.concat(part)));
  }
  return placements;
};

export const checkLevel = (level: Level): readonly Fault[] => {
  const plays = placementsOf(level).map((placement) => play(level, placement));
  const findings = [...checkLayout(level), ...checkSolutions(plays, level), ...plays.flatMap((each) => each.findings)];
  return findings.map(({ rule, detail }) => ({ level: level.id, rule, detail }));
};

const placeOf = ({ id }: Level): string => id.split('-')[0] ?? id;

export const checkPlaces = (levels: readonly Level[]): readonly Fault[] =>
  [...new Set(levels.map(placeOf))]
    .map((place) => ({ place, own: levels.filter((level) => placeOf(level) === place) }))
    .filter(({ own }) => own.length === LEVELS_PER_PLACE && own.every(({ solutions }) => solutions.length < 2))
    .map(({ place }) => ({ level: place, rule: 'no level with two solutions', detail: '' }));
