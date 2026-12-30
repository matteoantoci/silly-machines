import { PARTS, WIND_SECONDS } from '../../model/parts';
import { CIRCLE, clamp, disc, fillDisc, stand, style, within, type Brush } from '../level/draw/brush';
import { onStand, secondsAtWork, type PartDrawing } from './drawing';

interface Blowing {
  readonly spin: number;
  readonly wind: number;
}

const LOOK = { picture: 'fan', width: 51, height: 78 } as const;
const STAND = { x: -14, size: 0.88 } as const;
const BLOW_WAIT = 0.5;
const HUB = { x: 0.06 * LOOK.width, y: -0.63 * LOOK.height } as const;
const ROWS = [0, 1, 2, 3] as const;

const drawBlades = (brush: Brush, { spin, wind }: Blowing): void => {
  const { c } = brush;
  within(brush, { ...HUB, scale: [0.4 * LOOK.width, 0.34 * LOOK.height], alpha: clamp(wind * 1.4) }, () => {
    style(c, { fillStyle: '#e9e5c8', strokeStyle: 'rgba(120,150,140,.55)', lineWidth: 0.14 });
    disc(brush, { x: 0, y: 0, radius: 1 });
    c.fill();
    for (const row of ROWS) {
      const from = spin + row * 1.7;
      c.beginPath();
      c.arc(0, 0, 0.42 + row * 0.14, from % CIRCLE, (from % CIRCLE) + 1.5);
      c.stroke();
    }
    fillDisc(brush, { x: 0, y: 0, radius: 0.24 }, '#189aa0');
  });
};

const drawWind = (brush: Brush, { spin, wind }: Blowing): void => {
  const { c } = brush;
  within(brush, { alpha: wind * 0.85 }, () => {
    style(c, { strokeStyle: '#fff', lineWidth: 2.4 });
    for (const row of ROWS) {
      const x = LOOK.width * 0.55 + ((spin * 9 + row * 13) % 40);
      const y = HUB.y + (row - 1.5) * 13;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 7, y - 4, x + 14, y);
      c.stroke();
    }
  });
};

const drawFan = (brush: Brush, blowing: Blowing): void => {
  stand(brush, LOOK);
  if (blowing.wind > 0) {
    drawBlades(brush, blowing);
    drawWind(brush, blowing);
  }
};

const blowingAfter = (seconds: number): Blowing => ({
  spin: clamp(seconds / 0.4) * seconds * 22,
  wind: clamp(seconds * 4) * clamp((WIND_SECONDS - seconds) * 3),
});

const drawBlow = (brush: Brush, now: number): void =>
  onStand(brush, STAND, () => drawFan(brush, { spin: Math.max(0, now) * 18, wind: clamp(now * 4) }));

export const fan: PartDrawing = {
  look: LOOK,
  stand: STAND,
  draw: (brush, work) => drawFan(brush, blowingAfter(work ? secondsAtWork(work) : 0)),
  job: {
    draw: drawBlow,
    show: { from: -BLOW_WAIT, until: 1.3, speed: 1, touchedAt: 0, cues: PARTS.fan.reactions.power?.cues ?? [] },
  },
};
