import { nameOf, type Level, type Placement, type Point } from '../../model/level';
import {
  hasWon,
  hintNow,
  openLevel,
  showWish,
  tapLevel,
  tickLevel,
  type Hint,
  type LevelState,
  type Step,
} from '../../model/level-state';
import { recordRunTime } from '../readout/run-time';
import { startClock } from './clock';
import { actionCue } from './draw/idle';
import { createPainter } from './draw/scene';
import { createSurface } from './surface';
import type { Cue } from '../../model/cue';
import type { Art } from '../art';
import type { View } from '../stage/fit';

export interface LevelEvents {
  readonly onPress: () => void;
  readonly onCue: (cue: Cue) => void;
  readonly onPlacement: (placement: Placement) => void;
  readonly onPhase: (phase: LevelState['phase']['kind']) => void;
  readonly onWin: () => void;
}

export interface Game {
  readonly tap: (point: Point) => void;
  readonly fit: (view: View) => void;
  readonly stop: () => void;
}

interface Start extends LevelEvents {
  readonly canvas: HTMLCanvasElement;
  readonly level: Level;
  readonly placement: Placement;
  readonly isLast: boolean;
}

const describeState = (
  { dataset }: HTMLCanvasElement,
  { phase, placement, stop, menu, level, isLast }: LevelState
): void => {
  Object.assign(dataset, {
    level: level.id,
    last: isLast,
    phase: phase.kind,
    placement: nameOf(placement),
    stop: stop ?? '',
    menu: menu?.gap ?? '',
  });
};

const describeHint = ({ dataset }: HTMLCanvasElement, hint: Hint | null): void => {
  const name = hint?.kind === 'gap' ? `gap-${hint.gap}` : (hint?.kind ?? '');
  if (dataset['hint'] !== name) {
    Object.assign(dataset, { hint: name });
  }
};

const hasNews = (before: LevelState, after: LevelState): boolean =>
  before.phase.kind !== after.phase.kind ||
  before.placement !== after.placement ||
  before.stop !== after.stop ||
  before.menu !== after.menu;

const describeNews = (canvas: HTMLCanvasElement, before: LevelState, after: LevelState): void => {
  if (hasNews(before, after)) {
    describeState(canvas, after);
  }
};

const createActionSounds = (onCue: LevelEvents['onCue']): ((state: LevelState, now: number) => void) => {
  let before = 0;
  return (state, now) => {
    const cue = actionCue(state, before, now);
    before = now;
    if (cue) {
      onCue(cue);
    }
  };
};

const openWithWish = ({ level, placement, isLast }: Start): LevelState => {
  const opened = performance.now();
  const state = showWish(openLevel(level, placement, isLast), 0);
  recordRunTime(opened);
  return state;
};

export const startGame = (start: Start, art: Art): Game => {
  const { canvas, onCue, onPlacement, onPhase, onPress, onWin } = start;
  const surface = createSurface(canvas, art, createPainter(start.level, art.clip));
  let state = openWithWish(start);
  let isWon = false;
  const take = (step: Step): void => {
    const before = state;
    ({ state } = step);
    step.cues.forEach(onCue);
    describeNews(canvas, before, state);
    if (state.placement !== before.placement) {
      onPlacement(state.placement);
    }
    if (state.phase.kind !== before.phase.kind) {
      onPhase(state.phase.kind);
    }
  };
  describeState(canvas, state);
  const hearActions = createActionSounds(onCue);
  const clock = startClock((now) => {
    take(tickLevel(state, now));
    if (!isWon && hasWon(state, now)) {
      isWon = true;
      onWin();
    }
    hearActions(state, now);
    surface.draw(state, now);
    describeHint(canvas, hintNow(state, now));
  });
  const tap = (point: Point): void => {
    const touched = performance.now();
    const step = tapLevel(state, point, clock.now());
    if (step.state.run !== state.run) {
      recordRunTime(touched);
    }
    if (step.state !== state) {
      onPress();
    }
    take(step);
  };
  return {
    tap,
    fit: surface.fit,
    stop: () => {
      clock.stop();
      surface.release();
      art.release();
    },
  };
};
