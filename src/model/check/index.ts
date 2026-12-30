import { LEVELS_PER_PLACE, placeOf, type Level, type Placement } from '../level';
import { checkLaws } from './laws';
import { checkLayout } from './layout';
import { runPlacement } from './motion';
import { checkNudges } from './nudge';
import { checkSolutions } from './solutions';
import type { Fault } from './fault';

const placementsOf = ({ menu, gaps }: Level): readonly Placement[] => {
  let placements: readonly Placement[] = [[]];
  for (const _ of gaps) {
    placements = placements.flatMap((placement) => [null, ...menu].map((part) => placement.concat(part)));
  }
  return placements;
};

interface Exception {
  readonly isSensitive: boolean;
}

export const checkLevel = (level: Level, { isSensitive }: Exception = { isSensitive: false }): readonly Fault[] => {
  const runs = placementsOf(level).map((placement) => runPlacement(level, placement));
  const findings = [
    ...checkLayout(level),
    ...checkLaws(level),
    ...checkSolutions(runs, level),
    ...runs.flatMap((each) => each.findings),
    ...(isSensitive ? [] : runs.flatMap((each) => checkNudges(level, each))),
  ];
  return findings.map(({ rule, detail }) => ({ level: level.id, rule, detail }));
};

export const checkPlaces = (levels: readonly Level[]): readonly Fault[] =>
  [...new Set(levels.map(placeOf))]
    .map((place) => ({ place, own: levels.filter((level) => placeOf(level) === place) }))
    .filter(({ own }) => own.length === LEVELS_PER_PLACE && own.every(({ solutions }) => solutions.length < 2))
    .map(({ place }) => ({ level: place, rule: 'no level with two solutions', detail: '' }));
