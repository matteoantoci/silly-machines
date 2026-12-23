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
import { startClock } from './clock';
import { createPainter } from './draw/scene';
import { createSurface } from './surface';
import type { Cue } from '../../model/cue';
import type { Level, Placement, Point } from '../../model/level';
import type { Art } from '../art';
import type { View } from '../stage/fit';

export interface LevelEvents {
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
}

const describeState = ({ dataset }: HTMLCanvasElement, { phase, placement, stop, menu, level }: LevelState): void => {
  Object.assign(dataset, {
    level: level.id,
    phase: phase.kind,
    placement: placement.map((part) => part ?? '-').join(' '),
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

export const startGame = (start: Start, art: Art): Game => {
  const { canvas, level, placement, onCue, onPlacement, onPhase, onWin } = start;
  const surface = createSurface(canvas, art, createPainter(level, art.clip));
  let state = showWish(openLevel(level, placement), 0);
  let isWon = false;
  const take = (step: Step): void => {
    const before = state;
    ({ state } = step);
    step.cues.forEach(onCue);
    if (hasNews(before, state)) {
      describeState(canvas, state);
    }
    if (state.placement !== before.placement) {
      onPlacement(state.placement);
    }
    if (state.phase.kind !== before.phase.kind) {
      onPhase(state.phase.kind);
    }
  };
  describeState(canvas, state);
  const clock = startClock((now) => {
    take(tickLevel(state, now));
    if (!isWon && hasWon(state, now)) {
      isWon = true;
      onWin();
    }
    surface.draw(state, now);
    describeHint(canvas, hintNow(state, now));
  });
  return {
    tap: (point) => take(tapLevel(state, point, clock.now())),
    fit: surface.fit,
    stop: () => {
      clock.stop();
      surface.release();
      art.release();
    },
  };
};
