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

export const createSplashes = (play: (cue: Cue) => void): Splashes => {
  const splashes = new Map<string, readonly Splash[]>();
  const swimmers = new Set<Thing>();
  return {
    splashes,
    splash: ({ plan }, swimmer, { at, speed }) => {
      if (!plan.material.isWet || speed <= SOFT_TOUCH || swimmers.has(swimmer)) {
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
