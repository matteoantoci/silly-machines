import { ease } from '../../model/ease';
import { drawBall } from '../level/draw/ball';
import { clamp, stand, within, type Brush } from '../level/draw/brush';
import { PINK } from '../level/draw/colours';
import { JOB_BALL, onStand, type AtWork, type PartDrawing } from './drawing';

const LOOK = { picture: 'cushion', width: 98, height: 30 } as const;
const STAND = { x: 0, size: 0.86 } as const;
const BOUNCE_SECONDS = 0.8;
const PRESSED_SHARE = 0.18;
const APEX = BOUNCE_SECONDS * (PRESSED_SHARE + (1 - PRESSED_SHARE) / 2);

const wobble = ({ id, run, t }: AtWork): number => {
  const last = run.squashes.get(id)?.findLast(({ at }) => at <= t);
  if (!last) {
    return 0;
  }
  const since = t - last.at;
  return last.power * 0.34 * Math.exp(-since * 7) * Math.cos(since * 24);
};

const puff = (since: number): number => {
  if (since < 0) {
    return 0;
  }
  const swollen = 1.2 * ease(since, 0, 0.8) * (1 - clamp((since - 0.85) / 0.3));
  return swollen - 0.22 * Math.sin(clamp((since - 1.15) / 0.3) * Math.PI);
};

const stretchOf = (work: AtWork): number =>
  1 - wobble(work) + puff(work.t - (work.run.poweredAt.get(work.id) ?? Infinity));

const drawBounce = (brush: Brush, now: number): void => {
  const u = (now % BOUNCE_SECONDS) / BOUNCE_SECONDS;
  const air = Math.max(0, (u - PRESSED_SHARE) / (1 - PRESSED_SHARE));
  const squash = u < PRESSED_SHARE ? Math.sin((u / PRESSED_SHARE) * Math.PI) * 0.22 : 0;
  const hop = 4 * air * (1 - air);
  onStand(brush, { ...STAND, squash }, () => stand(brush, LOOK));
  drawBall(brush, { x: 0, y: -31 - hop * 26 + squash * 26, radius: JOB_BALL, angle: 0 }, PINK);
};

export const cushion: PartDrawing = {
  look: LOOK,
  stand: STAND,
  draw: (brush, work) => {
    const stretch = work ? stretchOf(work) : 1;
    within(brush, { scale: [1 + (1 - stretch) * 0.3, stretch] }, () => stand(brush, LOOK));
  },
  job: {
    draw: drawBounce,
    show: {
      from: APEX,
      until: APEX + BOUNCE_SECONDS,
      speed: 0.5,
      touchedAt: BOUNCE_SECONDS,
      cues: [{ at: 0, sound: 'boing' }],
    },
  },
};
