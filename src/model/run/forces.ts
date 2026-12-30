import { pull } from './pull';
import { blow } from './wind';
import type { Force } from '../parts';
import type { Machine, Thing } from './machine';

interface Working {
  readonly source: Thing;
  readonly force: Force;
  readonly at: number;
}

export interface Forces {
  readonly workingSince: ReadonlyMap<string, number>;
  readonly start: (work: Working) => void;
  readonly act: (time: number) => void;
  readonly isBusy: (time: number) => boolean;
}

const ACTS: Readonly<Record<Force['kind'], (source: Thing, machine: Machine, seconds: number) => void>> = {
  wind: blow,
  pull,
};

export const createForces = (machine: Machine): Forces => {
  const works: Working[] = [];
  const workingSince = new Map<string, number>();
  return {
    workingSince,
    start: (work) => {
      works.push(work);
      workingSince.set(work.source.plan.id, work.at);
    },
    act: (time) => {
      for (const { source, force, at } of works.filter((work) => time - work.at <= work.force.seconds)) {
        ACTS[force.kind](source, machine, time - at);
      }
    },
    isBusy: (time) => works.some(({ force, at }) => time < at + force.seconds),
  };
};
