import { OPENING_SECONDS, type LevelState } from '../../../model/level-state';
import { clamp, line, within, type Brush } from './brush';
import type { CharacterLook } from '../../look/characters';
import type { Pose, Tickle } from '../../look/openings';

const GROW = { from: 0.9, until: 1.3 } as const;
const SHRINK_SECONDS = 0.4;
const FADE_SECONDS = 0.15;
const TICKLE_COLOUR = '#5b7f93';

const smooth = (from: number, until: number, t: number): number => {
  const u = clamp((t - from) / (until - from));
  return u * u * (3 - 2 * u);
};

export const openingTime = ({ phase }: LevelState, now: number): number | null =>
  phase.kind === 'opening' ? now - phase.startedAt : null;

export const poseAt = (poses: readonly Pose[], t: number): Required<Omit<Pose, 'at'>> => {
  const next = poses.findIndex(({ at }) => at > t);
  const to = poses.at(next);
  const from = next === -1 ? to : (poses[next - 1] ?? to);
  const share = from && to && from !== to ? smooth(from.at, to.at, t) : 0;
  const mix = (key: 'angle' | 'stretch' | 'right' | 'up', rest: number): number => {
    const start = from?.[key] ?? rest;
    return start + ((to?.[key] ?? rest) - start) * share;
  };
  return { angle: mix('angle', 0), stretch: mix('stretch', 1), right: mix('right', 0), up: mix('up', 0) };
};

export const wishGrowth = (t: number | null): number =>
  t === null
    ? 0
    : smooth(GROW.from, GROW.until, t) * (1 - smooth(OPENING_SECONDS - SHRINK_SECONDS, OPENING_SECONDS, t));

export const drawTickle = (
  brush: Brush,
  { from, until, spots }: Tickle,
  { look, t }: { look: CharacterLook; t: number }
): void => {
  const alpha = clamp((t - from) / FADE_SECONDS) * clamp((until - t) / FADE_SECONDS);
  if (alpha <= 0) {
    return;
  }
  spots.forEach(({ x, y, angle }, i) => {
    const spot = { x: (x - 0.5) * look.width, y: (y - 1) * look.height };
    const start = 3 + 2.5 * Math.sin(t * 20 + i * 2);
    within(brush, { ...spot, angle, alpha }, () => {
      line(
        brush,
        [
          [start, 0],
          [start + 9, 0],
        ],
        { strokeStyle: TICKLE_COLOUR, lineWidth: 3.5 }
      );
    });
  });
};
