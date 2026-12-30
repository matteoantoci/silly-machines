import { drawBall } from '../level/draw/ball';
import { clamp, stand, within, type Brush } from '../level/draw/brush';
import { PINK } from '../level/draw/colours';
import { JOB_BALL, onStand, type PartDrawing } from './drawing';

const LOOK = { picture: 'cheese', width: 90, height: 66 } as const;
const STAND = { x: 0, size: 0.86 } as const;
const SLIDE_SECONDS = 1.6;
const SLIDE_AT = 0.25;

const drawSlide = (brush: Brush, now: number): void => {
  const t = now % SLIDE_SECONDS;
  const u = clamp((t - SLIDE_AT) / 0.8) ** 1.6;
  onStand(brush, STAND, () => stand(brush, LOOK));
  within(brush, { alpha: clamp((1.35 - t) * 6) }, () => {
    drawBall(brush, { x: 1 + u * 38, y: -57 + u * 47, radius: JOB_BALL, angle: u * 6 }, PINK);
  });
};

export const cheese: PartDrawing = {
  look: LOOK,
  stand: STAND,
  draw: (brush) => stand(brush, LOOK),
  job: {
    draw: drawSlide,
    show: { from: 0, until: 1.4, speed: 0.85, touchedAt: SLIDE_AT, cues: [{ at: 0, sound: 'roll', seconds: 0.8 }] },
  },
};
