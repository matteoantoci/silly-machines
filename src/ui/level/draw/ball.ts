import { fillDisc, style, within, type Brush } from './brush';

interface Ball {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly angle: number;
}

export const drawBall = (brush: Brush, ball: Ball, [light, middle, dark]: readonly [string, string, string]): void => {
  const { c } = brush;
  const { x, y, radius, angle } = ball;
  const shine = c.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius);
  shine.addColorStop(0, light);
  shine.addColorStop(0.55, middle);
  shine.addColorStop(1, dark);
  fillDisc(brush, ball, shine);
  within(brush, { x, y, angle }, () => {
    style(c, { strokeStyle: 'rgba(255,255,255,.5)', lineWidth: radius * 0.22 });
    c.beginPath();
    c.arc(0, 0, radius * 0.62, -0.5, 0.7);
    c.stroke();
  });
};
