import { GO } from '../../../model/stage';
import { fillDisc, style, within, type Brush } from './brush';

const RADIUS = 38;

interface GoLook {
  readonly isBusy: boolean;
  readonly isReady: boolean;
  readonly now: number;
}

export const drawGo = (brush: Brush, { isBusy, isReady, now }: GoLook): void => {
  const { c } = brush;
  const radius = RADIUS + (isReady ? 3 * Math.sin(now * 5) : 0);
  within(brush, { x: GO.x, y: GO.y, alpha: isBusy ? 0.35 : 1 }, () => {
    fillDisc(brush, { x: 0, y: 4, radius }, 'rgba(80,55,30,.22)');
    fillDisc(brush, { x: 0, y: 0, radius }, '#3c9f4f');
    fillDisc(brush, { x: 0, y: -2, radius: radius - 4 }, '#5fc46b');
    style(c, { fillStyle: '#fff', strokeStyle: '#fff', lineJoin: 'round', lineWidth: 6 });
    c.beginPath();
    c.moveTo(-9, -16);
    c.lineTo(16, -2);
    c.lineTo(-9, 12);
    c.closePath();
    c.fill();
    c.stroke();
  });
};
