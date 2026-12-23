import { GAP_BOX, GO, NO_TOUCH, STAGE } from '../stage';
import { findingIf, type Finding } from './fault';
import type { Gap, Level, Point } from '../level';

const TOUCH_DISTANCE = 120;
const LEVELS_PER_PLACE = 12;

interface Difficulty {
  readonly upTo: number;
  readonly gaps: readonly number[];
  readonly parts: number;
}

const FIRST_CASTLE_LEVEL: Difficulty = { upTo: 1, gaps: [1], parts: 2 };
const TWO_GAPS: Difficulty = { upTo: 1, gaps: [2], parts: 2 };
const LATER: readonly Difficulty[] = [
  { upTo: 4, gaps: [2, 3], parts: 3 },
  { upTo: 8, gaps: [3], parts: 3 },
  { upTo: LEVELS_PER_PLACE, gaps: [3], parts: 4 },
];

const difficultyOf = ({ id }: Level): Difficulty | undefined => {
  const [place, number] = id.split('-');
  const table = place === 'castle' ? [FIRST_CASTLE_LEVEL, { ...TWO_GAPS, upTo: 2 }, ...LATER] : [TWO_GAPS, ...LATER];
  return Number(number) >= 1 ? table.find(({ upTo }) => Number(number) <= upTo) : undefined;
};

const checkDifficulty = (level: Level): readonly Finding[] => {
  const { gaps, menu, id } = level;
  const allowed = difficultyOf(level);
  const isRight = allowed?.gaps.includes(gaps.length) === true && allowed.parts === new Set(menu).size;
  return findingIf(!isRight, 'difficulty', `${id} has ${gaps.length} gaps and ${menu.length} parts`);
};

const centreOf = ({ x, base }: Gap): Point => ({ x, y: base - GAP_BOX.foot - GAP_BOX.height / 2 });

const checkDistances = ({ gaps }: Level): readonly Finding[] => {
  const targets = [{ name: 'go', ...GO }, ...gaps.map((gap, i) => Object.assign(centreOf(gap), { name: `gap ${i}` }))];
  return targets.flatMap((one, i) =>
    targets
      .slice(i + 1)
      .filter((two) => Math.hypot(one.x - two.x, one.y - two.y) < TOUCH_DISTANCE)
      .map((two): Finding => ({ rule: 'touch distance', detail: `${one.name} and ${two.name}` }))
  );
};

const isTouchable = ({ x, base }: Gap): boolean =>
  x - GAP_BOX.width / 2 >= NO_TOUCH.sides &&
  x + GAP_BOX.width / 2 <= STAGE.width - NO_TOUCH.sides &&
  base - GAP_BOX.foot <= STAGE.height - NO_TOUCH.bottom;

export const checkLayout = (level: Level): readonly Finding[] => [
  ...checkDifficulty(level),
  ...checkDistances(level),
  ...level.gaps.flatMap((gap, i) => findingIf(!isTouchable(gap), 'no-touch zone', `gap ${i}`)),
];
