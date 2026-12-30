import { UNIT, type Thing } from './machine';
import type { Reaction } from '../parts';

type Kick = NonNullable<Reaction['kick']>;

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
