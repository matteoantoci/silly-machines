import type { Shape } from './run/shape';

export type Wish = 'tissues' | 'trousers' | 'lamp' | 'oil-can' | 'bath' | 'teddy' | 'marshmallow' | 'sandwich' | 'cake';

export const METAL_WISHES: ReadonlySet<Wish> = new Set(['lamp', 'oil-can', 'bath']);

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
  bath: [block(-21, 86, 42)],
  teddy: [block(-27, 36, 54)],
  marshmallow: [block(-14, 6, 28), block(-46, 32, 36)],
  sandwich: [block(-21, 50, 42)],
  cake: [block(-27, 66, 54), block(-60, 44, 12)],
};
