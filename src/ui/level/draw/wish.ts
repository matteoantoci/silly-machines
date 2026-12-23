import { bubbleAt, PUFFS } from '../../look/bubble';
import { lookOf } from '../../look/look';
import { WISHES } from '../../look/wishes';
import { stand, style, within, type Brush } from './brush';
import type { Point } from '../../../model/level';

const SWING = 0.09;

const createCloud = (): Path2D => {
  const cloud = new Path2D();
  for (const [x, y, radius] of PUFFS) {
    cloud.moveTo(x + radius, y);
    cloud.arc(x, y, radius, 0, 2 * Math.PI);
  }
  return cloud;
};

const cloud = createCloud();

export const drawWish = (
  brush: Brush,
  { wish, foot }: { wish: string; foot: Point },
  { alpha, growth, now }: { alpha: number; growth: number; now: number }
): void => {
  if (alpha <= 0) {
    return;
  }
  const { c } = brush;
  const { picture, inBubble } = lookOf(WISHES, wish);
  const { x, y, scale } = bubbleAt(foot, growth);
  within(brush, { x, y, alpha, scale: [scale, scale] }, () => {
    style(c, { fillStyle: '#fff', strokeStyle: 'rgba(150,120,90,.35)', lineWidth: 2 });
    c.stroke(cloud);
    c.fill(cloud);
    within(brush, { x: 1, y: 1, angle: SWING * growth * Math.sin(now * 7) }, () =>
      stand(brush, { picture, ...inBubble }, { x: 0, y: inBubble.height / 2 })
    );
  });
};
