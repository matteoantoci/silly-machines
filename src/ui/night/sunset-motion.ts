import { along, ease } from '../../model/ease';
import { STANDING, type ProfessorPose } from '../professor/pose';

export const SUNSET_SECONDS = 3.2;

interface Sunset {
  readonly pose: ProfessorPose;
  readonly sunk: number;
}

const THE_SUN = { x: 90, y: -90 } as const;
const WAKES_AGAIN_AT = 1.7;

export const sunsetAt = (t: number): Sunset => {
  const lids = along(t, [
    [0, 0.45],
    [1.5, 0.88],
    [WAKES_AGAIN_AT, 0.35],
    [2.2, 0.35],
    [SUNSET_SECONDS, 0.7],
  ]);
  return {
    pose: {
      ...STANDING,
      focus: THE_SUN,
      lids,
      nod: along(t, [
        [0, 0],
        [1.5, 6],
        [WAKES_AGAIN_AT, -2],
        [2.2, 0],
        [SUNSET_SECONDS, 4],
      ]),
    },
    sunk: ease(t, 0, 2.8),
  };
};
