import { UNIT, type Contact, type Thing } from './machine';
import type { Cue } from '../cue';

const SOFT_TOUCH = 60;
const WATER_DRAG = 3;

export interface Splash {
  readonly at: number;
  readonly x: number;
}

export interface Splashes {
  readonly splashes: ReadonlyMap<string, readonly Splash[]>;
  readonly splash: (tub: Thing, swimmer: Thing, contact: Contact) => void;
}

const isInside = ({ plan }: Thing, { body }: Thing): boolean => {
  const x = body.translation().x * UNIT;
  const sides = plan.shapes.flatMap((shape) => (shape.form === 'block' ? [shape.x] : []));
  return x > Math.min(...sides) && x < Math.max(...sides);
};

export const createSplashes = (play: (cue: Cue) => void): Splashes => {
  const splashes = new Map<string, readonly Splash[]>();
  const swimmers = new Set<Thing>();
  return {
    splashes,
    splash: (tub, swimmer, { at, speed }) => {
      const { plan } = tub;
      if (!plan.material.isWet || speed <= SOFT_TOUCH || swimmers.has(swimmer) || !isInside(tub, swimmer)) {
        return;
      }
      swimmers.add(swimmer);
      swimmer.body.setLinearDamping(WATER_DRAG);
      splashes.set(plan.id, [...(splashes.get(plan.id) ?? []), { at, x: swimmer.body.translation().x * UNIT }]);
      play({ at, sound: 'pop', rate: 0.5 });
      play({ at: at + 0.12, sound: 'pop', rate: 0.8 });
    },
  };
};
