import { box, CIRCLE, style, within, type Box, type Brush } from './brush';
import { GLOW, HINT } from './colours';
import type { Point } from '../../../model/level';
import type { Hint } from '../../../model/level-state';

interface Swelling extends Point {
  readonly pulse: number | null;
}

const PULSE_SECONDS = 1.3;
const GROWTH = 0.09;
const EDGE = 7;
const RING = 9;
export const RING_LINE = 5;

export const pulseOf = ({ since }: Pick<Hint, 'since'>, now: number): number =>
  0.5 - 0.5 * Math.cos(((now - since) / PULSE_SECONDS) * CIRCLE);

export const gapPulse = (hint: Hint | null, index: number, now: number): number | null =>
  hint?.kind === 'gap' && hint.gap === index ? pulseOf(hint, now) : null;

export const LARGEST_RING = EDGE + RING;

export const ringAround = (pulse: number): number => EDGE + RING * pulse;

export const drawRing = (brush: Brush, { x, y, width, height, round }: Box, pulse: number | null): void => {
  if (pulse === null) {
    return;
  }
  const out = ringAround(pulse);
  style(brush.c, { fillStyle: GLOW, strokeStyle: HINT, lineWidth: RING_LINE });
  box(brush, { x: x - out, y: y - out, width: width + 2 * out, height: height + 2 * out, round: round + out });
  brush.c.fill();
  brush.c.stroke();
};

export const swell = (brush: Brush, { x, y, pulse }: Swelling, draw: () => void): void => {
  const scale = 1 + GROWTH * (pulse ?? 0);
  within(brush, { x, y, scale: [scale, scale] }, () => {
    brush.c.translate(-x, -y);
    draw();
  });
};
