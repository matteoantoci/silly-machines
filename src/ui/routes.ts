import { createSignal } from 'solid-js';
import { finishLevel, placeParts } from '../model/progress';
import type { Level, LevelId, Place, Placement } from '../model/level';
import type { ProgressStore } from '../shell/progress';
import type { Accessor } from 'solid-js';

export type Screen =
  | { readonly name: 'workshop' }
  | { readonly name: 'place'; readonly place: Place; readonly newFace: LevelId | null }
  | { readonly name: 'level'; readonly place: Place; readonly level: Level };

export interface Routes {
  readonly screen: Accessor<Screen>;
  readonly openWorkshop: () => void;
  readonly openPlace: (place: Place) => void;
  readonly openLevel: (place: Place, level: Level) => void;
  readonly keepParts: (level: Level, placement: Placement) => void;
  readonly finish: (level: Level) => void;
}

export const createRoutes = ({ now, change }: ProgressStore): Routes => {
  const [screen, setScreen] = createSignal<Screen>({ name: 'workshop' });
  let newFace: LevelId | null = null;
  return {
    screen,
    openWorkshop: () => setScreen({ name: 'workshop' }),
    openPlace: (place) => {
      setScreen({ name: 'place', place, newFace });
      newFace = null;
    },
    openLevel: (place, level) => setScreen({ name: 'level', place, level }),
    keepParts: ({ id }, placement) => change(placeParts(now(), id, placement)),
    finish: ({ id }) => {
      if (!now().finished.includes(id)) {
        newFace = id;
        change(finishLevel(now(), id));
      }
    },
  };
};
