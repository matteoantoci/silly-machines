import { LEVELS_PER_PLACE, placeOf, PLACES, type Level, type LevelId, type Place } from './level';

export interface LevelButton {
  readonly number: number;
  readonly level: Level | null;
  readonly state: 'locked' | 'open' | 'finished';
  readonly isNext: boolean;
}

export const placesOf = (levels: readonly Level[]): readonly Place[] => {
  const made = new Set(levels.map(placeOf));
  return PLACES.filter((place) => made.has(place));
};

export interface PlaceProgress {
  readonly place: Place;
  readonly isFinished: boolean;
}

export const placeProgress = (levels: readonly Level[], finished: readonly LevelId[]): readonly PlaceProgress[] =>
  placesOf(levels).map((place) => ({
    place,
    isFinished: levels.filter((level) => placeOf(level) === place).every(({ id }) => finished.includes(id)),
  }));

const inPlace = (levels: readonly Level[], place: Place): readonly (Level | null)[] =>
  Array.from(
    { length: LEVELS_PER_PLACE },
    (_, i) => levels.find(({ id }) => id === (`${place}-${i + 1}` satisfies LevelId)) ?? null
  );

export const levelButtons = (
  levels: readonly Level[],
  place: Place,
  finished: readonly LevelId[]
): readonly LevelButton[] => {
  const numbered = inPlace(levels, place);
  const isFinished = (level: Level): boolean => finished.includes(level.id);
  const stateOf = (level: Level | null, i: number): LevelButton['state'] => {
    if (level === null) {
      return 'locked';
    }
    if (isFinished(level)) {
      return 'finished';
    }
    const before = numbered.slice(0, i).findLast((each) => each !== null);
    return !before || isFinished(before) ? 'open' : 'locked';
  };
  const states = numbered.map(stateOf);
  const next = states.indexOf('open');
  return numbered.map((level, i) => ({
    number: i + 1,
    level,
    state: states[i] ?? 'locked',
    isNext: i === next,
  }));
};
