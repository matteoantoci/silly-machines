import { CASTLE_DOOR, type DoorLook } from './doors';
import type { Place } from '../../model/level';
import type { MadePlace } from '../../model/levels';
import type { LayerLook } from './workshop';

export interface FlagLook extends LayerLook {
  readonly frames: number;
  readonly seconds: number;
}

export interface PlaceLook {
  readonly background: string;
  readonly door: DoorLook;
  readonly outside: { readonly sky: string; readonly wall: string };
  readonly flag?: FlagLook;
}

type PlaceLooks = Readonly<Record<MadePlace, PlaceLook> & Partial<Record<Place, PlaceLook>>>;

export const PLACE_LOOKS: PlaceLooks = {
  castle: {
    background: 'castle',
    door: CASTLE_DOOR,
    outside: { sky: 'place-castle', wall: 'place-castle-wall' },
    flag: {
      picture: 'place-castle-flag',
      left: 781.67,
      top: 50,
      width: 43.33,
      height: 43.33,
      frames: 40,
      seconds: 2.4,
    },
  },
};
