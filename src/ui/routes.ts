import { createSignal } from 'solid-js';
import { finishLevel, placeParts, seePart } from '../model/progress';
import { createScenes, type Scenes } from './session/scenes';
import type { Level, LevelId, Place, Placement } from '../model/level';
import type { LastPlay } from '../model/level-buttons';
import type { LevelState } from '../model/level-state';
import type { Part } from '../model/parts';
import type { SessionState } from '../model/session';
import type { ProgressStore } from '../shell/progress';
import type { SunView } from './place/Sun';
import type { SessionController } from './session/controller';
import type { Accessor } from 'solid-js';

const SECOND_TAP = 400;

export type Screen =
  | { readonly name: 'workshop' }
  | ({
      readonly name: 'place';
      readonly place: Place;
      readonly sun: SunView;
    } & LastVisit)
  | {
      readonly name: 'level';
      readonly place: Place;
      readonly level: Level;
      readonly openedBy: 'child' | 'parent';
      readonly isLast: boolean;
    }
  | { readonly name: 'parent'; readonly startsAtLevels: boolean };

export interface Routes extends Omit<Scenes, 'sayGoodbye' | 'leaveParentArea'> {
  readonly screen: Accessor<Screen>;
  readonly takesTouch: () => boolean;
  readonly openWorkshop: () => void;
  readonly openPlace: (place: Place) => void;
  readonly openLevel: (place: Place, level: Level) => void;
  readonly leaveLevel: (place: Place) => void;
  readonly press: () => void;
  readonly changePhase: (phase: LevelState['phase']['kind']) => void;
  readonly openParentArea: () => void;
  readonly closeParentArea: () => void;
  readonly openAnyLevel: (place: Place, level: Level) => void;
  readonly closeAnyLevel: () => void;
  readonly seePart: (part: Part) => void;
  readonly keepParts: (level: Level, placement: Placement) => void;
  readonly finish: (level: Level) => void;
}

const WORKSHOP: Screen = { name: 'workshop' };

const isCounted = (screen: Screen): boolean =>
  screen.name === 'place' || (screen.name === 'level' && screen.openedBy === 'child');

const shownScreen = (screen: Screen, { kind }: SessionState): Screen =>
  isCounted(screen) && kind !== 'open' ? WORKSHOP : screen;

type LevelEvents = Pick<Routes, 'press' | 'changePhase'>;

const tellSession = ({ send }: SessionController): LevelEvents => ({
  press: () => {
    send('press');
  },
  changePhase: (phase) => {
    if (phase === 'run') {
      send('run-start');
    }
    if (phase === 'build' || phase === 'ended') {
      send('run-end');
    }
  },
});

interface LastVisit extends LastPlay {
  readonly newFinished: LevelId | null;
}

interface Keeping extends Pick<Routes, 'keepParts' | 'finish'> {
  readonly startLevel: (level: Level) => void;
  readonly takeLastVisit: () => LastVisit;
}

const createKeeping = ({ now, change }: ProgressStore): Keeping => {
  let last: LastVisit = { won: null, newFinished: null, lastPlayed: null };
  return {
    keepParts: ({ id }, placement) => change(placeParts(now(), id, placement)),
    startLevel: ({ id }) => {
      last = { ...last, lastPlayed: id };
    },
    finish: ({ id }) => {
      last = { ...last, won: id };
      if (!now().finished.includes(id)) {
        last = { ...last, newFinished: id };
        change(finishLevel(now(), id));
      }
    },
    takeLastVisit: () => {
      const taken = last;
      last = { ...last, won: null, newFinished: null };
      return taken;
    },
  };
};

export const createRoutes = (progress: ProgressStore, session: SessionController, clock: () => number): Routes => {
  const [screen, showScreen] = createSignal<Screen>(WORKSHOP);
  const { sayGoodbye, leaveParentArea, ...scenes } = createScenes(session);
  const { startLevel, takeLastVisit, ...keeping } = createKeeping(progress);
  let isLastLevel = false;
  let changedAt = Number.NEGATIVE_INFINITY;
  const setScreen = (next: Screen): void => {
    changedAt = clock();
    session.count(isCounted(next));
    showScreen(next);
  };
  const openPlace = (place: Place): void => {
    const { state, step } = session.send('list-open');
    if (state.kind === 'open') {
      setScreen({ name: 'place', place, ...takeLastVisit(), sun: { stage: state.shownStage, step } });
    }
  };
  const endLevel = (): void => {
    isLastLevel = false;
    sayGoodbye();
    setScreen(WORKSHOP);
  };
  session.onLevelOver(endLevel);
  return {
    ...scenes,
    ...keeping,
    ...tellSession(session),
    screen: () => shownScreen(screen(), session.state()),
    takesTouch: () => clock() - changedAt >= SECOND_TAP,
    openWorkshop: () => setScreen(WORKSHOP),
    openPlace,
    seePart: (part) => {
      changedAt = clock();
      progress.change(seePart(progress.now(), part));
    },
    openLevel: (place, level) => {
      startLevel(level);
      isLastLevel = session.send('level-start').isLast;
      setScreen({ name: 'level', place, level, openedBy: 'child', isLast: isLastLevel });
    },
    leaveLevel: (place) => (isLastLevel ? endLevel() : openPlace(place)),
    openParentArea: () => setScreen({ name: 'parent', startsAtLevels: false }),
    closeParentArea: () => {
      leaveParentArea();
      setScreen(WORKSHOP);
    },
    openAnyLevel: (place, level) => setScreen({ name: 'level', place, level, openedBy: 'parent', isLast: false }),
    closeAnyLevel: () => setScreen({ name: 'parent', startsAtLevels: true }),
  };
};
