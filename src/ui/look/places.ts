import type { Place } from '../../model/level';

export interface PlaceLook {
  readonly background: string;
}

export const PLACES: Readonly<Partial<Record<Place, PlaceLook>>> = {
  castle: { background: 'castle' },
};
