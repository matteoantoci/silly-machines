import type { Place } from '../../model/level';
import type { MadePlace } from '../../model/levels';

export interface PlaceLook {
  readonly background: string;
  readonly door: string;
  readonly outside: { readonly sky: string; readonly wall: string };
}

type PlaceLooks = Readonly<Record<MadePlace, PlaceLook> & Partial<Record<Place, PlaceLook>>>;

export const PLACE_LOOKS: PlaceLooks = {
  castle: {
    background: 'castle',
    door: 'door-castle',
    outside: { sky: 'place-castle', wall: 'place-castle-wall' },
  },
};
