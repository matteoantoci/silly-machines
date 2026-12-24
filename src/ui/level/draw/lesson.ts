import { ease } from '../../../model/ease';
import { WAY, type LevelState } from '../../../model/level-state';
import { CIRCLE, clamp, fillDisc, within, type Brush } from './brush';
import { GLOW, PINK } from './colours';
import { openingTime } from './opening';
import type { Point } from '../../../model/level';

const WISH = { from: 1.3, until: 2.7, hops: 3, height: 9, lean: 0.12, glow: 44, middle: 24 } as const;
const BALL = { hops: 2, height: 7 } as const;
const DOT = { radius: 4, edge: 1.8, calm: 0.9, inARun: 0.4 } as const;
const LEAD_RADIUS = 8;

interface Hop {
  readonly up: number;
  readonly angle: number;
  readonly glow: number;
}

const STILL: Hop = { up: 0, angle: 0, glow: 0 };

const lessonTime = (state: LevelState, now: number): number | null =>
  state.level.lesson ? openingTime(state, now) : null;

export const wishHop = (state: LevelState, now: number): Hop => {
  const t = lessonTime(state, now);
  if (t === null || t < WISH.from || t > WISH.until) {
    return STILL;
  }
  const share = (t - WISH.from) / (WISH.until - WISH.from);
  return {
    up: WISH.height * Math.abs(Math.sin(share * WISH.hops * Math.PI)),
    angle: WISH.lean * Math.sin(share * WISH.hops * CIRCLE),
    glow: clamp(share * 6) * clamp((1 - share) * 6),
  };
};

export const ballHop = (state: LevelState, now: number): number => {
  const t = lessonTime(state, now);
  return t === null || t < WAY.ballWakes || t > WAY.from
    ? 0
    : BALL.height * Math.abs(Math.sin(((t - WAY.ballWakes) / (WAY.from - WAY.ballWakes)) * BALL.hops * Math.PI));
};

const shownDots = (state: LevelState, now: number): number => {
  const t = lessonTime(state, now);
  return Math.round((t === null ? 1 : ease(t, WAY.from, WAY.until)) * state.way.length);
};

export const leadOf = (state: LevelState, now: number): Point | null => {
  const shown = shownDots(state, now);
  return lessonTime(state, now) !== null && shown > 0 && shown < state.way.length ? (state.way[shown] ?? null) : null;
};

export const drawWishGlow = (brush: Brush, { x, y }: Point, { glow }: Hop): void => {
  if (glow > 0) {
    within(brush, { alpha: glow }, () => fillDisc(brush, { x, y: y - WISH.middle, radius: WISH.glow }, GLOW));
  }
};

const alphaOf = ({ phase }: LevelState): number => {
  if (phase.kind === 'ended') {
    return 0;
  }
  return phase.kind === 'run' ? DOT.inARun : DOT.calm;
};

export const drawWay = (brush: Brush, state: LevelState, now: number): void => {
  const alpha = alphaOf(state);
  if (state.way.length === 0 || alpha === 0) {
    return;
  }
  within(brush, { alpha }, () => {
    for (const { x, y } of state.way.slice(0, shownDots(state, now))) {
      fillDisc(brush, { x, y, radius: DOT.radius + DOT.edge }, '#fff');
      fillDisc(brush, { x, y, radius: DOT.radius }, PINK[1]);
    }
    const lead = leadOf(state, now);
    if (lead) {
      fillDisc(brush, { ...lead, radius: LEAD_RADIUS + DOT.edge }, '#fff');
      fillDisc(brush, { ...lead, radius: LEAD_RADIUS }, PINK[1]);
    }
  });
};
