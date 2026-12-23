import { CIRCLE, disc, style, within, type Brush } from './brush';

const SMALLEST = 0.3;

export const drawSoap = (brush: Brush, bubble: { x: number; y: number; radius: number }, alpha = 1): void => {
  const { c } = brush;
  const { x, y, radius } = bubble;
  if (radius <= SMALLEST) {
    return;
  }
  within(brush, { alpha }, () => {
    style(c, {
      fillStyle: 'rgba(190,230,250,.4)',
      strokeStyle: 'rgba(110,175,215,.9)',
      lineWidth: Math.min(2, radius * 0.18),
    });
    disc(brush, bubble);
    c.fill();
    c.stroke();
    style(c, { fillStyle: 'rgba(255,255,255,.95)' });
    c.beginPath();
    c.ellipse(x - radius * 0.38, y - radius * 0.42, radius * 0.24, radius * 0.15, -0.7, 0, CIRCLE);
    c.fill();
  });
};
