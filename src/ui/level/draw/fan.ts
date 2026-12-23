import { PART_LOOKS } from '../../look/parts';
import { CIRCLE, clamp, disc, fillDisc, style, within, type Brush } from './brush';

const { width, height } = PART_LOOKS.fan;
const HUB = { x: 0.06 * width, y: -0.63 * height } as const;
const ROWS = [0, 1, 2, 3] as const;

const drawBlades = (brush: Brush, spin: number, wind: number): void => {
  const { c } = brush;
  within(brush, { ...HUB, scale: [0.4 * width, 0.34 * height], alpha: clamp(wind * 1.4) }, () => {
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

const drawWind = (brush: Brush, spin: number, wind: number): void => {
  const { c } = brush;
  within(brush, { alpha: wind * 0.85 }, () => {
    style(c, { strokeStyle: '#fff', lineWidth: 2.4 });
    for (const row of ROWS) {
      const x = width * 0.55 + ((spin * 9 + row * 13) % 40);
      const y = HUB.y + (row - 1.5) * 13;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 7, y - 4, x + 14, y);
      c.stroke();
    }
  });
};

export const drawFanAtWork = (brush: Brush, spin: number, wind: number): void => {
  if (wind > 0) {
    drawBlades(brush, spin, wind);
    drawWind(brush, spin, wind);
  }
};
