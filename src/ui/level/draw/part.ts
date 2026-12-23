import { ease } from '../../../model/ease';
import { WIND_SECONDS, type Part } from '../../../model/parts';
import { PART_LOOKS } from '../../look/parts';
import { clamp, shade, stand, within, type Brush } from './brush';
import { drawFanAtWork } from './fan';
import type { Moment } from '../../../model/level-state';
import type { Positions } from '../../../model/run';

export interface Work {
  readonly spin: number;
  readonly wind: number;
  readonly swing: number;
}

interface PlacedPart {
  readonly id: string;
  readonly part: Part;
  readonly base: number;
}

export const REST: Work = { spin: 0, wind: 0, swing: 0 };

const ANKLE = { x: -20, y: -58 } as const;
const KICK = { reach: 0.7, out: 0.07, back: 0.35 } as const;

export const swingAt = (since: number): number =>
  since < 0 ? 0 : KICK.reach * clamp(since / KICK.out) * (1 - clamp((since - KICK.out) / KICK.back)) ** 2;

export const drawPart = (brush: Brush, part: Part, { spin, wind, swing }: Work = REST): void => {
  within(brush, { ...ANKLE, angle: -swing }, () => stand(brush, PART_LOOKS[part], { x: -ANKLE.x, y: -ANKLE.y }));
  if (part === 'fan') {
    drawFanAtWork(brush, spin, wind);
  }
};

const workOf = (id: string, { run, t }: Moment): Work => {
  const blowing = t - (run.windAt.get(id) ?? Infinity);
  const kick = run.kicksAt.get(id)?.findLast((at) => at <= t);
  const swing = kick === undefined ? 0 : swingAt(t - kick);
  return blowing <= 0
    ? { ...REST, swing }
    : {
        swing,
        spin: clamp(blowing / 0.4) * blowing * 22,
        wind: clamp(blowing * 4) * clamp((WIND_SECONDS - blowing) * 3),
      };
};

const wobble = (id: string, { run, t }: Moment): number => {
  const last = run.squashes.get(id)?.findLast(({ at }) => at <= t);
  if (!last) {
    return 0;
  }
  const since = t - last.at;
  return last.power * 0.34 * Math.exp(-since * 7) * Math.cos(since * 24);
};

const puff = (since: number): number => {
  if (since < 0) {
    return 0;
  }
  const swollen = 1.2 * ease(since, 0, 0.8) * (1 - clamp((since - 0.85) / 0.3));
  return swollen - 0.22 * Math.sin(clamp((since - 1.15) / 0.3) * Math.PI);
};

const stretchOf = ({ id, part }: PlacedPart, moment: Moment): number => {
  const poweredAt = moment.run.poweredAt.get(id) ?? Infinity;
  return 1 - wobble(id, moment) + (PART_LOOKS[part].puffs ? puff(moment.t - poweredAt) : 0);
};

export const drawPlacedPart = (
  brush: Brush,
  placed: PlacedPart,
  { positions, moment }: { positions: Positions; moment: Moment | null }
): void => {
  const pose = positions[placed.id];
  if (!pose) {
    return;
  }
  const stretch = moment ? stretchOf(placed, moment) : 1;
  shade(brush, { x: pose.x, y: placed.base, width: PART_LOOKS[placed.part].width * 0.9 });
  within(brush, { ...pose, scale: [1 + (1 - stretch) * 0.3, stretch] }, () => {
    drawPart(brush, placed.part, moment ? workOf(placed.id, moment) : REST);
  });
};
