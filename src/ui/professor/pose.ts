import type { Point } from '../../model/level';
import type { ArmPose } from './arm';

interface CapPose {
  readonly at: Point;
  readonly turn: number;
  readonly scale: number;
}

export interface ProfessorPose {
  readonly focus: Point | null;
  readonly at: Point;
  readonly turn: number;
  readonly squash: number;
  readonly nod: number;
  readonly lids: number;
  readonly yawn: number;
  readonly arm: ArmPose;
  readonly cap: CapPose | null;
  readonly tuck: number;
}

export const WORN: CapPose = { at: { x: 0, y: 0 }, turn: 0, scale: 1 };

export const STANDING: ProfessorPose = {
  focus: null,
  at: { x: 0, y: 0 },
  turn: 0,
  squash: 0,
  nod: 0,
  lids: 0,
  yawn: 0,
  arm: { turn: 0, length: 1, isInPocket: false },
  cap: null,
  tuck: 0,
};

export const ASLEEP: ProfessorPose = {
  ...STANDING,
  at: { x: -116, y: -7 },
  turn: -52,
  lids: 1,
  yawn: 0.22,
  cap: WORN,
  tuck: 1,
};
