import { along } from '../../model/ease';
import { EYES_AHEAD, type EyesPose } from '../buttons/eyes';
import { blinkAt } from '../look/blink';

interface FaceTurn {
  readonly face: number | null;
  readonly eyes: EyesPose;
}

const FIRST_TURN = 1.6;
const TURN_SECONDS = 2.8;
const ORDER = [3, 0, 7, 5, 1, 10, 8, 2, 11, 4, 9, 6] as const;

const NOBODY: FaceTurn = { face: null, eyes: EYES_AHEAD };

const lookAround = (t: number): EyesPose => ({
  gaze: {
    x: along(t, [
      [0, 0],
      [0.16, -1],
      [0.75, -1],
      [0.95, 1],
      [1.5, 1],
      [1.7, 0],
    ]),
    y: 0,
  },
  lids: blinkAt(t - 0.72),
});

const blinkTwice = (t: number): EyesPose => ({ ...EYES_AHEAD, lids: blinkAt(t) + blinkAt(t - 0.4) });

export const faceTurnAt = (t: number, count: number): FaceTurn => {
  const faces = ORDER.filter((face) => face < count);
  const turn = Math.floor((t - FIRST_TURN) / TURN_SECONDS);
  const face = faces[turn % faces.length];
  if (turn < 0 || face === undefined) {
    return NOBODY;
  }
  const since = t - FIRST_TURN - turn * TURN_SECONDS;
  return { face, eyes: turn % 2 === 0 ? lookAround(since) : blinkTwice(since) };
};
