import { PARTS } from '../../model/parts';
import { drawBall } from '../level/draw/ball';
import { clamp, stand, within, type Brush } from '../level/draw/brush';
import { PINK } from '../level/draw/colours';
import { JOB_BALL, onStand, type AtWork, type PartDrawing } from './drawing';

const LOOK = { picture: 'boot', width: 83, height: 66 } as const;
const STAND = { x: -10, size: 0.8 } as const;
const ANKLE = { x: -20, y: -58 } as const;
const KICK = { reach: 0.7, out: 0.07, back: 0.35 } as const;
const KICK_SECONDS = 1.6;
const FALL_SECONDS = 0.45;

const swingAt = (since: number): number =>
  since < 0 ? 0 : KICK.reach * clamp(since / KICK.out) * (1 - clamp((since - KICK.out) / KICK.back)) ** 2;

const swingOf = ({ id, run, t }: AtWork): number => {
  const kick = run.kicksAt.get(id)?.findLast((at) => at <= t);
  return kick === undefined ? 0 : swingAt(t - kick);
};

const drawBoot = (brush: Brush, swing: number): void =>
  within(brush, { ...ANKLE, angle: -swing }, () => stand(brush, LOOK, { x: -ANKLE.x, y: -ANKLE.y }));

const drawKick = (brush: Brush, now: number): void => {
  const t = now % KICK_SECONDS;
  const since = t - FALL_SECONDS;
  const fly = Math.max(0, since);
  const fall = clamp(t / FALL_SECONDS) ** 2;
  onStand(brush, STAND, () => drawBoot(brush, swingAt(since)));
  within(brush, { alpha: clamp((0.75 - since) * 5) }, () => {
    const spot = { x: 2 + fly * 95, y: -78 + fall * 42 - fly * 60 + fly * fly * 90 };
    drawBall(brush, { ...spot, radius: JOB_BALL, angle: fly * 9 }, PINK);
  });
};

export const boot: PartDrawing = {
  look: LOOK,
  stand: STAND,
  draw: (brush, work) => drawBoot(brush, work ? swingOf(work) : 0),
  job: {
    draw: drawKick,
    show: {
      from: 0,
      until: 1.3,
      speed: 0.8,
      touchedAt: FALL_SECONDS,
      cues: PARTS.boot.reactions.touch?.cues ?? [],
    },
  },
};
