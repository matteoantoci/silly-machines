import { drawBall } from './ball';
import { clamp, within, type Brush } from './brush';
import { PINK } from './colours';
import { drawPart, REST, swingAt } from './part';
import type { Part } from '../../../model/parts';

const BALL = 8;
const BOUNCE_SECONDS = 0.8;
const SLIDE_SECONDS = 1.6;
const KICK_SECONDS = 1.6;
const FALL_SECONDS = 0.45;
const PRESSED_SHARE = 0.18;

const drawBounce = (brush: Brush, now: number): void => {
  const u = (now % BOUNCE_SECONDS) / BOUNCE_SECONDS;
  const air = Math.max(0, (u - PRESSED_SHARE) / (1 - PRESSED_SHARE));
  const squash = u < PRESSED_SHARE ? Math.sin((u / PRESSED_SHARE) * Math.PI) * 0.22 : 0;
  const hop = 4 * air * (1 - air);
  within(brush, { scale: [0.86, 0.86 * (1 - squash)] }, () => drawPart(brush, 'cushion'));
  drawBall(brush, { x: 0, y: -31 - hop * 26 + squash * 26, radius: BALL, angle: 0 }, PINK);
};

const drawSlide = (brush: Brush, now: number): void => {
  const t = now % SLIDE_SECONDS;
  const u = clamp((t - 0.25) / 0.8) ** 1.6;
  within(brush, { scale: [0.86, 0.86] }, () => drawPart(brush, 'cheese'));
  within(brush, { alpha: clamp((1.35 - t) * 6) }, () => {
    drawBall(brush, { x: 1 + u * 38, y: -57 + u * 47, radius: BALL, angle: u * 6 }, PINK);
  });
};

const drawBlow = (brush: Brush, now: number): void => {
  within(brush, { x: -14, scale: [0.88, 0.88] }, () => drawPart(brush, 'fan', { ...REST, spin: now * 18, wind: 1 }));
};

const drawKick = (brush: Brush, now: number): void => {
  const t = now % KICK_SECONDS;
  const since = t - FALL_SECONDS;
  const fly = Math.max(0, since);
  const fall = clamp(t / FALL_SECONDS) ** 2;
  within(brush, { x: -10, scale: [0.8, 0.8] }, () => drawPart(brush, 'boot', { ...REST, swing: swingAt(since) }));
  within(brush, { alpha: clamp((0.75 - since) * 5) }, () => {
    const spot = { x: 2 + fly * 95, y: -78 + fall * 42 - fly * 60 + fly * fly * 90 };
    drawBall(brush, { ...spot, radius: BALL, angle: fly * 9 }, PINK);
  });
};

const JOBS: Readonly<Record<Part, (brush: Brush, now: number) => void>> = {
  cushion: drawBounce,
  cheese: drawSlide,
  fan: drawBlow,
  boot: drawKick,
};

export const drawJob = (brush: Brush, part: Part, now: number): void => JOBS[part](brush, now);
