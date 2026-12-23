import { ease } from '../../model/ease';
import { ELBOW, fromTheFoot, PALM, POCKET } from '../look/professor';
import type { Point } from '../../model/level';

export interface ArmPose {
  readonly turn: number;
  readonly length: number;
  readonly isInPocket: boolean;
}

const REACH_AT = 0.2;
export const IN_AT = 0.5;
export const DEEP_AT = 0.65;
export const FOUND_AT = 0.95;
export const OUT_AT = 1.1;
export const RAISED_AT = 1.4;
const SHORT_ARM = 0.68;

export const elbow = fromTheFoot(ELBOW);
export const palm = fromTheFoot(PALM);
export const pocket = fromTheFoot(POCKET);
export const RAISED = Math.atan2(palm.y - elbow.y, palm.x - elbow.x);
const INTO_THE_POCKET = Math.PI / 2 - RAISED;
const REACH = Math.hypot(palm.x - elbow.x, palm.y - elbow.y);
const SLIM_IN_THE_POCKET = 0.24;

export const pullAt = (t: number): ArmPose => {
  const turn = ease(t, REACH_AT, IN_AT) - ease(t, OUT_AT, RAISED_AT);
  const isInPocket = t >= IN_AT && t < OUT_AT;
  const deep = ease(t, IN_AT, DEEP_AT) - ease(t, FOUND_AT, OUT_AT);
  return { turn, length: 1 - (1 - SHORT_ARM) * (isInPocket ? 1 - deep : turn), isInPocket };
};

export const angleOf = ({ turn }: ArmPose): number => turn * INTO_THE_POCKET;

export const widthOf = ({ turn }: ArmPose): number => 1 - SLIM_IN_THE_POCKET * Math.max(0, turn);

export const handOf = (arm: ArmPose): Point => {
  const angle = RAISED + angleOf(arm);
  return {
    x: elbow.x + Math.cos(angle) * REACH * arm.length,
    y: elbow.y + Math.sin(angle) * REACH * arm.length,
  };
};
