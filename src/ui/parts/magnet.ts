import { POLE, PULL_SECONDS } from '../../model/parts';
import { drawBall } from '../level/draw/ball';
import { clamp, stand, style, within, type Brush } from '../level/draw/brush';
import { STEEL } from '../level/draw/colours';
import { JOB_BALL, onStand, secondsAtWork, type PartDrawing } from './drawing';

interface Pulling {
  readonly seconds: number;
  readonly strength: number;
}

const LOOK = { picture: 'magnet', width: 66.9, height: 68 } as const;
const STAND = { x: 10, size: 0.9 } as const;
const PULL_LOOP = 2.2;
const PULL_AT = 0.5;
const HOLDS_FOR = 1;
const ROWS = [0, 1, 2] as const;
const FAR = 58;
const SPEED = 1.7;

const drawWaves = (brush: Brush, { seconds, strength }: Pulling): void => {
  const { c } = brush;
  for (const row of ROWS) {
    const share = (seconds * SPEED + row / ROWS.length) % 1;
    const distance = FAR * (1 - share) + 6;
    const half = 8 + distance * 0.32;
    within(brush, { ...POLE, alpha: strength * clamp(share * 4) }, () => {
      style(c, { strokeStyle: '#ffd34d', lineWidth: 3.2 });
      c.beginPath();
      c.moveTo(-distance, -half);
      c.quadraticCurveTo(-distance - half * 0.55, 0, -distance, half);
      c.stroke();
    });
  }
};

const drawMagnet = (brush: Brush, pulling: Pulling): void => {
  stand(brush, LOOK);
  if (pulling.strength > 0) {
    drawWaves(brush, pulling);
  }
};

const pullingAfter = (seconds: number): Pulling => ({
  seconds,
  strength: clamp(seconds * 6) * clamp((PULL_SECONDS - seconds) * 6),
});

const drawPull = (brush: Brush, now: number): void => {
  const t = now % PULL_LOOP;
  const since = t - PULL_AT;
  const near = clamp(since / 0.45) ** 2;
  const falling = Math.max(0, since - HOLDS_FOR);
  const strength = since > 0 ? clamp((HOLDS_FOR - since) * 8 + 1) : 0;
  onStand(brush, STAND, () => drawMagnet(brush, { seconds: Math.max(0, since), strength }));
  within(brush, { alpha: clamp((PULL_LOOP - t) * 5) * clamp(t * 6) }, () => {
    const spot = { x: -40 + near * 28, y: Math.min(-JOB_BALL, -JOB_BALL - near * 36 + falling ** 2 * 320) };
    drawBall(brush, { ...spot, radius: JOB_BALL, angle: -near * 2 }, STEEL);
  });
};

export const magnet: PartDrawing = {
  look: LOOK,
  stand: STAND,
  draw: (brush, work) => drawMagnet(brush, pullingAfter(work ? secondsAtWork(work) : 0)),
  job: {
    draw: drawPull,
    show: {
      from: 0,
      until: 2.05,
      speed: 1.12,
      touchedAt: PULL_AT,
      cues: [{ at: 0, sound: 'hum', seconds: HOLDS_FOR }],
    },
  },
};
