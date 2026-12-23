import type { Place } from '../../model/level';

export interface PlaceLook {
  readonly background: string;
  readonly door: string;
  readonly outside: { readonly sky: string; readonly wall: string };
}

export const PLACES: Readonly<Partial<Record<Place, PlaceLook>>> = {
  castle: {
    background: 'castle',
    door: 'door-castle',
    outside: { sky: 'place-castle', wall: 'place-castle-wall' },
  },
};
