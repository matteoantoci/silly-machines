import { createSignal } from 'solid-js';
import { finishLevel, placeParts, seePart } from '../model/progress';
import type { Level, LevelId, Place, Placement } from '../model/level';
import type { Part } from '../model/parts';
import type { ProgressStore } from '../shell/progress';
import type { Accessor } from 'solid-js';

const SECOND_TAP = 400;

export type Screen =
  | { readonly name: 'workshop' }
  | { readonly name: 'place'; readonly place: Place; readonly newFace: LevelId | null }
  | { readonly name: 'level'; readonly place: Place; readonly level: Level; readonly openedBy: 'child' | 'parent' }
  | { readonly name: 'parent'; readonly startsAtLevels: boolean };

export interface Routes {
  readonly screen: Accessor<Screen>;
  readonly takesTouch: (startedAt: number) => boolean;
  readonly openWorkshop: () => void;
  readonly openPlace: (place: Place) => void;
  readonly openLevel: (place: Place, level: Level) => void;
  readonly openParentArea: () => void;
  readonly openAnyLevel: (place: Place, level: Level) => void;
  readonly closeAnyLevel: () => void;
  readonly seePart: (part: Part) => void;
  readonly keepParts: (level: Level, placement: Placement) => void;
  readonly finish: (level: Level) => void;
}

export const createRoutes = ({ now, change }: ProgressStore, clock: () => number): Routes => {
  const [screen, showScreen] = createSignal<Screen>({ name: 'workshop' });
  let newFace: LevelId | null = null;
  let changedAt = Number.NEGATIVE_INFINITY;
  const setScreen = (next: Screen): void => {
    changedAt = clock();
    showScreen(next);
  };
  return {
    screen,
    takesTouch: (startedAt) => startedAt - changedAt >= SECOND_TAP,
    openWorkshop: () => setScreen({ name: 'workshop' }),
    openPlace: (place) => {
      setScreen({ name: 'place', place, newFace });
      newFace = null;
    },
    openLevel: (place, level) => setScreen({ name: 'level', place, level, openedBy: 'child' }),
    openParentArea: () => setScreen({ name: 'parent', startsAtLevels: false }),
    openAnyLevel: (place, level) => setScreen({ name: 'level', place, level, openedBy: 'parent' }),
    closeAnyLevel: () => setScreen({ name: 'parent', startsAtLevels: true }),
    seePart: (part) => {
      changedAt = clock();
      change(seePart(now(), part));
    },
    keepParts: ({ id }, placement) => change(placeParts(now(), id, placement)),
    finish: ({ id }) => {
      if (!now().finished.includes(id)) {
        newFace = id;
        change(finishLevel(now(), id));
      }
    },
  };
};
