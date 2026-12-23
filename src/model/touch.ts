import { GAP_BOX, GO, NO_TOUCH, PLATE, STAGE } from './stage';
import type { Gap, Level, Point } from './level';
import type { Part } from './parts';

const POINTER = 9;
const ABOVE_THE_PART = 84;
const AROUND_THE_CHARACTER = 20;
const LOWEST_TOUCH = STAGE.height - NO_TOUCH.bottom;

interface Plate {
  readonly part: Part;
  readonly left: number;
}

export interface Menu {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly isBelow: boolean;
  readonly plates: readonly Plate[];
}

export const gapCentre = ({ x, base }: Gap): Point => ({ x, y: base - GAP_BOX.foot - GAP_BOX.height / 2 });

const distance = (one: Point, two: Point): number => Math.hypot(one.x - two.x, one.y - two.y);

export const isTouch = ({ x, y }: Point): boolean =>
  x >= NO_TOUCH.sides && x <= STAGE.width - NO_TOUCH.sides && y <= LOWEST_TOUCH;

export const isOnGo = (point: Point): boolean => isTouch(point) && distance(point, GO) <= GO.reach;

export const isOnCharacter = ({ pieces }: Level, point: Point): boolean =>
  isTouch(point) &&
  pieces.some(
    (piece) =>
      piece.kind === 'character' &&
      piece.discs.some((disc) => distance(point, disc) <= disc.radius + AROUND_THE_CHARACTER)
  );

export const gapUnder = (gaps: readonly Gap[], point: Point): number | null => {
  if (!isTouch(point)) {
    return null;
  }
  const distances = gaps.map((gap) => distance(point, gapCentre(gap)));
  const nearest = Math.min(...distances);
  return nearest <= GAP_BOX.reach ? distances.indexOf(nearest) : null;
};

export const menuAt = ({ menu }: Level, { x, base }: Gap): Menu => {
  const width = menu.length * (PLATE.size + PLATE.gap) - PLATE.gap;
  const right = STAGE.width - NO_TOUCH.sides - width;
  const left = Math.min(right, Math.max(NO_TOUCH.sides, x - width / 2));
  const isBelow = base + POINTER + PLATE.size <= LOWEST_TOUCH;
  return {
    left,
    top: isBelow ? base + POINTER : base - ABOVE_THE_PART - PLATE.size,
    width,
    isBelow,
    plates: menu.map((part, i) => ({ part, left: left + i * (PLATE.size + PLATE.gap) })),
  };
};

export const partUnder = ({ top, plates }: Menu, point: Point): Part | null => {
  const isInRow = isTouch(point) && point.y > top - PLATE.margin && point.y < top + PLATE.size + PLATE.margin;
  const plate = plates.find(
    ({ left }) => point.x >= left - PLATE.gap / 2 && point.x < left + PLATE.size + PLATE.gap / 2
  );
  return isInRow && plate ? plate.part : null;
};
