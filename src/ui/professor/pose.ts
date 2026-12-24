import type { Point } from '../../model/level';

export interface ProfessorPose {
  readonly at: Point;
  readonly turn: number;
  readonly focus: Point | null;
  readonly nod: number;
  readonly lids: number;
  readonly hasCap: boolean;
  readonly isInBed: boolean;
}

export const STANDING: ProfessorPose = {
  at: { x: 0, y: 0 },
  turn: 0,
  focus: null,
  nod: 0,
  lids: 0,
  hasCap: false,
  isInBed: false,
};

export const SLEEPY: ProfessorPose = { ...STANDING, lids: 0.5, hasCap: true };

export const ASLEEP: ProfessorPose = {
  ...SLEEPY,
  at: { x: -116, y: -7 },
  turn: -52,
  lids: 1,
  isInBed: true,
};
