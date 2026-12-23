import { lookOf } from '../../look/look';
import { WISHES } from '../../look/wishes';
import { stand, style, within, type Brush } from './brush';
import type { Point } from '../../../model/level';

const PUFFS = [
  [-24, 4, 19],
  [-10, -12, 20],
  [13, -13, 21],
  [26, 3, 18],
  [8, 13, 19],
  [-12, 13, 18],
  [-6, 45, 6],
  [-14, 59, 4],
] as const;

const FROM_FOOT = { x: 18, y: -246 } as const;

const createCloud = (): Path2D => {
  const cloud = new Path2D();
  for (const [x, y, radius] of PUFFS) {
    cloud.moveTo(x + radius, y);
    cloud.arc(x, y, radius, 0, 2 * Math.PI);
  }
  return cloud;
};

const cloud = createCloud();

export const drawWish = (brush: Brush, { wish, foot }: { wish: string; foot: Point }, alpha: number): void => {
  if (alpha <= 0) {
    return;
  }
  const { c } = brush;
  const { picture, inBubble } = lookOf(WISHES, wish);
  within(brush, { x: foot.x + FROM_FOOT.x, y: foot.y + FROM_FOOT.y, alpha }, () => {
    style(c, { fillStyle: '#fff', strokeStyle: 'rgba(150,120,90,.35)', lineWidth: 2 });
    c.stroke(cloud);
    c.fill(cloud);
    stand(brush, { picture, ...inBubble }, { x: 1, y: 1 + inBubble.height / 2 });
  });
};
