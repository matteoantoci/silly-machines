import type { Shape } from './run/shape';

export type Wish = 'tissues' | 'trousers' | 'lamp' | 'oil-can';

const block = (y: number, width: number, height: number): Shape => ({
  form: 'block',
  x: 0,
  y,
  width,
  height,
  round: 0,
});

export const WISH_SHAPES: Readonly<Record<Wish, readonly Shape[]>> = {
  tissues: [block(-9, 48, 18)],
  trousers: [block(-24, 42, 48)],
  lamp: [block(-14, 18, 28), block(-43, 36, 30)],
  'oil-can': [block(-15, 40, 30), block(-39, 12, 18)],
};
