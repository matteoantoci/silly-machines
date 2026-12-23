import { ease } from '../../model/ease';
import { fromTheFoot, PROFESSOR } from '../look/professor';
import { DEEP_AT, handOf, pocket, pullAt, RAISED_AT } from './arm';
import { WORN, type ProfessorPose } from './pose';
import type { Point } from '../../model/level';

const { left, top, width, height } = PROFESSOR.nightCap;
const worn = fromTheFoot({ x: left + width / 2, y: top + height / 2 });

const FOLDED = 0.12;
const IN_HAND = 0.5;
const FLIGHT_SECONDS = 0.8;
const FLIGHT_HEIGHT = 46;
export const ON_THE_HEAD_AT = RAISED_AT + FLIGHT_SECONDS;

const fromTheHead = ({ x, y }: Point): Point => ({ x: x - worn.x, y: y - worn.y });

const inTheHand = (t: number): ProfessorPose['cap'] => ({
  at: fromTheHead(handOf(pullAt(t))),
  turn: 0,
  scale: FOLDED + (IN_HAND - FOLDED) * ease(t, DEEP_AT, RAISED_AT),
});

const flight = (from: Point, share: number, scale: number): ProfessorPose['cap'] => ({
  at: {
    x: from.x * (1 - share),
    y: from.y * (1 - share) - FLIGHT_HEIGHT * 4 * share * (1 - share),
  },
  turn: -360 * (1 - share),
  scale: scale + (WORN.scale - scale) * share,
});

export const capOnAt = (t: number): ProfessorPose['cap'] => {
  if (t < DEEP_AT) {
    return null;
  }
  if (t < RAISED_AT) {
    return inTheHand(t);
  }
  const share = Math.min(1, (t - RAISED_AT) / FLIGHT_SECONDS);
  return share === 1 ? WORN : flight(fromTheHead(handOf(pullAt(RAISED_AT))), share, IN_HAND);
};

export const capOffAt = (t: number): ProfessorPose['cap'] => {
  const share = Math.min(1, Math.max(0, t / FLIGHT_SECONDS));
  if (share === 0) {
    return WORN;
  }
  return share === 1 ? null : flight(fromTheHead(pocket), 1 - share, FOLDED);
};

export const whereIs = (cap: ProfessorPose['cap']): Point | null =>
  cap === null ? null : { x: worn.x + cap.at.x, y: worn.y + cap.at.y };
