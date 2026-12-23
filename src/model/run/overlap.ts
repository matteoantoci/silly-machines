import { UNIT, type Machine, type Thing } from './machine';
import type { Collider } from '@dimforge/rapier2d-deterministic-compat';

export interface Overlap {
  readonly depth: number;
  readonly mover: string;
}

const depthBetween = ({ world }: Machine, one: Collider, two: Collider): number => {
  let depth = 0;
  world.contactPair(one, two, (manifold) => {
    for (let i = 0; i < manifold.numContacts(); i += 1) {
      depth = Math.max(depth, -manifold.contactDist(i) * UNIT);
    }
  });
  return depth;
};

const depthOf = (machine: Machine, { body }: Thing): number => {
  let depth = 0;
  const measure = (collider: Collider): void =>
    machine.world.contactPairsWith(collider, (other) => {
      depth = Math.max(depth, depthBetween(machine, collider, other));
    });
  for (let i = 0; i < body.numColliders(); i += 1) {
    measure(body.collider(i));
  }
  return depth;
};

export const deepestOverlap = (machine: Machine, known: Overlap): Overlap => {
  let deepest = known;
  for (const thing of machine.movers) {
    const depth = depthOf(machine, thing);
    deepest = depth > deepest.depth ? { depth, mover: thing.plan.id } : deepest;
  }
  return deepest;
};
