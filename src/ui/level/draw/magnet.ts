import { POLE } from '../../../model/parts';
import { clamp, style, within, type Brush } from './brush';

const ROWS = [0, 1, 2] as const;
const FAR = 58;
const SPEED = 1.7;

export const drawMagnetAtWork = (brush: Brush, seconds: number, strength: number): void => {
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
