import { placesOf } from '../src/model/level-buttons.ts';
import { nameOf } from '../src/model/level.ts';
import { LEVELS } from '../src/model/levels/index.ts';
import { PLATE } from '../src/model/stage.ts';
import { gapCentre, menuAt } from '../src/model/touch.ts';
import { BED, doorAt } from '../src/ui/look/workshop.ts';
import type { Level, LevelId, Placement, Point } from '../src/model/level.ts';
import type { Part } from '../src/model/parts.ts';

export const CASTLE_DOOR: Point = doorAt(0, placesOf(LEVELS).length);
export const PROFESSOR_IN_BED: Point = { x: BED.left + BED.width / 2, y: BED.top + BED.height / 2 };
export const EMPTY_WALL: Point = { x: 620, y: 40 };
export const IN_THE_SIDE_ZONE: Point = { x: 43, y: 308 };

export const castleLevel = (number: number): Level => {
  const id: LevelId = `castle-${number}`;
  const level = LEVELS.find((each) => each.id === id);
  if (!level) {
    throw new Error(`There is no level "${id}".`);
  }
  return level;
};

export const solutionOf = ({ id, solutions }: Level): Placement => {
  const [solution] = solutions;
  if (!solution) {
    throw new Error(`The level "${id}" has no solution.`);
  }
  return solution;
};

const gapOf = ({ id, gaps }: Level, index: number): Level['gaps'][number] => {
  const gap = gaps[index];
  if (!gap) {
    throw new Error(`The level "${id}" has no gap ${index}.`);
  }
  return gap;
};

export const gapAt = (level: Level, index: number): Point => gapCentre(gapOf(level, index));

export const plateAt = (level: Level, index: number, part: Part): Point => {
  const { top, plates } = menuAt(level, gapOf(level, index));
  const plate = plates.find((each) => each.part === part);
  if (!plate) {
    throw new Error(`The menu of the level "${level.id}" has no ${part}.`);
  }
  return { x: plate.left + PLATE.size / 2, y: top + PLATE.size / 2 };
};

export const tapsFor = (level: Level, placement: Placement): readonly Point[] =>
  placement.flatMap((part, index) => (part ? [gapAt(level, index), plateAt(level, index, part)] : []));

export const CASTLE_11 = castleLevel(11);
export const WIN = nameOf(solutionOf(CASTLE_11));
