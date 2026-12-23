import { GO } from '../../../model/stage';
import { fillDisc, style, within, type Brush } from './brush';
import { drawRing, swell } from './pulse';

const RADIUS = 38;
const AREA = { x: GO.x - RADIUS, y: GO.y - RADIUS, width: 2 * RADIUS, height: 2 * RADIUS, round: RADIUS } as const;

const drawButton = (brush: Brush): void => {
  const { c } = brush;
  fillDisc(brush, { x: GO.x, y: GO.y + 4, radius: RADIUS }, 'rgba(80,55,30,.22)');
  fillDisc(brush, { x: GO.x, y: GO.y, radius: RADIUS }, '#3c9f4f');
  fillDisc(brush, { x: GO.x, y: GO.y - 2, radius: RADIUS - 4 }, '#5fc46b');
  style(c, { fillStyle: '#fff', strokeStyle: '#fff', lineJoin: 'round', lineWidth: 6 });
  c.beginPath();
  c.moveTo(GO.x - 9, GO.y - 16);
  c.lineTo(GO.x + 16, GO.y - 2);
  c.lineTo(GO.x - 9, GO.y + 12);
  c.closePath();
  c.fill();
  c.stroke();
};

export const drawGo = (brush: Brush, { isBusy, pulse }: { isBusy: boolean; pulse: number | null }): void => {
  drawRing(brush, AREA, pulse);
  within(brush, { alpha: isBusy ? 0.35 : 1 }, () => swell(brush, { x: GO.x, y: GO.y, pulse }, () => drawButton(brush)));
};
