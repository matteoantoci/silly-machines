import { UNIT, type Thing } from './machine';
import type { Reaction } from '../parts';

type Kick = NonNullable<Reaction['kick']>;

const TOE = { near: 20, far: 72, above: 70 } as const;

export interface Kicks {
  readonly kicksAt: ReadonlyMap<string, readonly number[]>;
  readonly hasKicked: (boot: Thing, toucher: Thing | null) => boolean;
  readonly kick: (boot: Thing, toucher: Thing | null, at: number) => void;
}

const pairOf = (boot: Thing, toucher: Thing): string => `${boot.plan.id} ${toucher.plan.id}`;

export const kickAway = (boot: Thing, { body }: Thing, { speed, up, heel }: Kick): void => {
  const isBehind = body.translation().x < boot.body.translation().x + heel / UNIT;
  body.setLinvel({ x: (isBehind ? -speed : speed) / UNIT, y: -up / UNIT }, true);
};

export const standingBefore = (boot: Thing, movers: readonly Thing[]): Thing | null => {
  const { x, y } = boot.body.translation();
  const aheadOf = ({ body }: Thing): number => (body.translation().x - x) * UNIT;
  const isBefore = (thing: Thing): boolean =>
    thing.plan.part === null &&
    aheadOf(thing) >= TOE.near &&
    aheadOf(thing) <= TOE.far &&
    Math.abs(thing.body.translation().y - y) * UNIT <= TOE.above;
  return movers.filter(isBefore).toSorted((one, other) => aheadOf(one) - aheadOf(other))[0] ?? null;
};

export const createKicks = (): Kicks => {
  const kicksAt = new Map<string, readonly number[]>();
  const kicked = new Set<string>();
  return {
    kicksAt,
    hasKicked: (boot, toucher) => toucher !== null && kicked.has(pairOf(boot, toucher)),
    kick: (boot, toucher, at) => {
      const { id } = boot.plan;
      kicksAt.set(id, [...(kicksAt.get(id) ?? []), at]);
      if (toucher) {
        kicked.add(pairOf(boot, toucher));
      }
    },
  };
};
