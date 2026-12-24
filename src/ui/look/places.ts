import { CASTLE_DOOR, type DoorLook } from './doors';
import type { Place } from '../../model/level';
import type { MadePlace } from '../../model/levels';

export interface PlaceLook {
  readonly background: string;
  readonly door: DoorLook;
  readonly outside: { readonly sky: string; readonly wall: string };
}

type PlaceLooks = Readonly<Record<MadePlace, PlaceLook> & Partial<Record<Place, PlaceLook>>>;

export const PLACE_LOOKS: PlaceLooks = {
  castle: {
    background: 'castle',
    door: CASTLE_DOOR,
    outside: { sky: 'place-castle', wall: 'place-castle-wall' },
  },
};
