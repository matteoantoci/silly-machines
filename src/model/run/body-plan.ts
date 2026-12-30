import { MATERIALS, type Material } from './material';
import type { Part, Start } from '../parts';
import type { Shape } from './shape';

type Motion = 'fixed' | 'free' | 'held' | 'carried';
type Layer = 'any' | 'ground' | 'tower';

export interface BodyPlan {
  readonly id: string;
  readonly material: Material;
  readonly motion: Motion;
  readonly layer: Layer;
  readonly x: number;
  readonly y: number;
  readonly shapes: readonly Shape[];
  readonly tone: number;
  readonly isOnWheels: boolean;
  readonly isMetal: boolean;
  readonly hinge: number | null;
  readonly part: { readonly name: Part; readonly starts: Start } | null;
}

export const block = (x: number, y: number, size: { width: number; height: number; round?: number }): Shape => ({
  form: 'block',
  round: 0,
  ...size,
  x,
  y,
});

export const base = {
  motion: 'free',
  layer: 'any',
  tone: 0,
  isOnWheels: false,
  isMetal: false,
  hinge: null,
  part: null,
} as const;

export const fixture = (id: string, shapes: readonly Shape[], more: Partial<BodyPlan> = {}): BodyPlan => ({
  ...base,
  id,
  material: MATERIALS.wood,
  motion: 'fixed',
  x: 0,
  y: 0,
  shapes,
  ...more,
});
