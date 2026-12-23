import { gapId, type Level, type Piece, type Point } from '../../../model/level';
import { hintNow, momentNow, positionsNow, type Hint, type Moment, type LevelState } from '../../../model/level-state';
import { bubbleAt } from '../../look/bubble';
import { endingNow, type EndingNow } from '../../look/ending-now';
import { drawBackdrop } from './backdrop';
import { clamp, type Brush } from './brush';
import { drawCharacter } from './character';
import { drawEffects } from './effects';
import { drawGap } from './gap';
import { drawGo } from './go';
import { drawMenu } from './menu';
import { openingTime, wishGrowth } from './opening';
import { drawPlacedPart } from './part';
import { BEHIND_THE_CHARACTER, drawLayer, IN_FRONT, layerOf, UNDER_THE_PARTS } from './pieces';
import { gapPulse, pulseOf, swell } from './pulse';
import { createWire, drawPower } from './wire';
import { drawWish } from './wish';
import type { Positions } from '../../../model/run';
import type { Clip } from '../../art';
import type { View } from '../../stage/fit';

const WISH_LEAVES = { from: 6, to: 16 } as const;

export interface Scene {
  readonly state: LevelState;
  readonly now: number;
  readonly hint: Hint | null;
  readonly growth: number;
  readonly moment: Moment | null;
  readonly positions: Positions;
  readonly focus: Point;
  readonly ending: EndingNow;
}

export interface Painter {
  readonly backdrop: (brush: Brush, view: View) => void;
  readonly frame: (brush: Brush, state: LevelState, now: number) => void;
}

const sceneAt = (state: LevelState, now: number, foot: Point): Scene => {
  const moment = momentNow(state, now);
  const positions = positionsNow(state, now);
  const growth = wishGrowth(openingTime(state, now));
  const rest = growth > 0 ? bubbleAt(foot, growth) : positions[state.level.goal.mover];
  return {
    state,
    now,
    hint: hintNow(state, now),
    growth,
    moment,
    positions,
    focus: moment?.run.watchAt(moment.t) ?? rest ?? { x: 0, y: 0 },
    ending: endingNow(state.level.ending, moment),
  };
};

const wishAlpha = ({ state, positions }: Scene): number => {
  const { mover } = state.level.goal;
  const start = state.start[mover];
  const now = positions[mover];
  const way = start && now ? Math.hypot(now.x - start.x, now.y - start.y) : 0;
  return 1 - clamp((way - WISH_LEAVES.from) / (WISH_LEAVES.to - WISH_LEAVES.from));
};

const drawPartAt = (brush: Brush, index: number, scene: Scene): void => {
  const { level, placement } = scene.state;
  const gap = level.gaps[index];
  const part = placement[index];
  if (gap && part) {
    swell(brush, { x: gap.x, y: gap.base, pulse: gapPulse(scene.hint, index, scene.now) }, () =>
      drawPlacedPart(brush, { id: gapId(index), part, base: gap.base }, scene)
    );
  }
};

const drawControls = (brush: Brush, { state, hint, now }: Scene): void => {
  const isOver = state.isLast && state.phase.kind === 'ended';
  if (state.menu === null && !isOver) {
    const isBusy = state.phase.kind === 'run' || state.phase.kind === 'reset';
    drawGo(brush, { isBusy, pulse: hint?.kind === 'go' ? pulseOf(hint, now) : null });
  }
};

const footOf = (pieces: readonly Piece[]): Point => {
  const character = pieces.find((piece) => piece.kind === 'character');
  if (!character) {
    throw new Error('This level has no character.');
  }
  return { x: character.x, y: character.base };
};

export const createPainter = (level: Level, clip: Clip): Painter => {
  const wires = level.links.map(createWire);
  const foot = footOf(level.pieces);
  const behind = layerOf(level.pieces, BEHIND_THE_CHARACTER);
  const underParts = layerOf(level.pieces, UNDER_THE_PARTS);
  const inFront = layerOf(level.pieces, IN_FRONT);
  const drawGaps = (brush: Brush, scene: Scene, drawAt: typeof drawPartAt): void =>
    level.gaps.forEach((_, index) => drawAt(brush, index, scene));
  return {
    backdrop: (brush, view) => drawBackdrop(brush, level, { view, wires }),
    frame: (brush, state, now) => {
      const scene = sceneAt(state, now, foot);
      wires.forEach((wire) => drawPower(brush, wire, scene.moment));
      drawGaps(brush, scene, drawGap);
      drawLayer(brush, behind, scene);
      drawCharacter(brush, scene, { foot, clip });
      drawWish(
        brush,
        { wish: level.wish, foot },
        {
          alpha: wishAlpha(scene),
          growth: scene.growth,
          now,
        }
      );
      drawLayer(brush, underParts, scene);
      drawGaps(brush, scene, drawPartAt);
      drawLayer(brush, inFront, scene);
      drawControls(brush, scene);
      drawEffects(brush, clip.look.effects, { foot, seconds: scene.ending.seconds ?? 0 });
      drawMenu(brush, scene);
    },
  };
};
