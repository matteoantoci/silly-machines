import { gapId, type Level } from '../level';
import { isElectrical, type Part, type Start } from '../parts';
import { findingIf, type Finding } from './fault';

const RULE = 'law of the tools';
const BOTH_ELECTRICAL_FROM = 17;

interface Use {
  readonly id: string;
  readonly part: Part;
  readonly starts: Start;
}

const usesIn = ({ pieces, gaps, solutions }: Level): readonly Use[] => [
  ...pieces.flatMap((piece) => (piece.kind === 'part' ? [piece] : [])),
  ...solutions.flatMap((placement) =>
    gaps.flatMap(({ starts }, i) => {
      const part = placement[i];
      return part ? [{ id: gapId(i), part, starts }] : [];
    })
  ),
];

const checkUse = ({ id, part, starts }: Use, wired: ReadonlySet<string>): readonly Finding[] => [
  ...findingIf(isElectrical(part) !== (starts === 'power'), RULE, `${part} at ${id} starts by ${starts}`),
  ...findingIf((starts === 'power') !== wired.has(id), RULE, `${id} starts by ${starts}, and its wire does not fit`),
];

const checkMenu = ({ id, gaps, menu }: Level): readonly Finding[] => {
  const isLate = Number(id.split('-')[1]) >= BOTH_ELECTRICAL_FROM;
  const hasWire = gaps.some(({ starts }) => starts === 'power');
  const electrical = menu.filter(isElectrical).length;
  return findingIf(isLate && hasWire && electrical < 2, RULE, 'the wire gives the answer away');
};

export const checkLaws = (level: Level): readonly Finding[] => {
  const wired = new Set(level.links.map(({ to }) => to));
  return [...usesIn(level).flatMap((use) => checkUse(use, wired)), ...checkMenu(level)];
};
