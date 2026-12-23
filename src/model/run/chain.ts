import { UNIT, type Contact, type Machine, type Thing } from './machine';
import type { ChainEvent, Gap, Level } from '../level';

const STILL_SPEED = 14;

export interface Chain {
  readonly touch: (contact: Contact) => void;
  readonly look: () => void;
  readonly isMoving: () => boolean;
  readonly wonAt: () => number | null;
  readonly stoppedAt: () => number | null;
}

const joins = ({ sides: [a, b] }: Contact, one: string, two: string): boolean =>
  (a.plan.id === one && b.plan.id === two) || (a.plan.id === two && b.plan.id === one);

const isTouch = (event: ChainEvent, contact: Contact): boolean =>
  'touches' in event && joins(contact, event.mover, event.touches);

const hasMovedPast = (event: ChainEvent, { find }: Machine): boolean => {
  if ('touches' in event) {
    return false;
  }
  const spot = find(event.mover)?.body.translation();
  if (!spot) {
    return false;
  }
  return 'below' in event ? spot.y * UNIT > event.below : spot.x * UNIT > event.beyond;
};

export const createChain = ({ gaps, goal }: Level, machine: Machine): Chain => {
  const { movers, speedOf } = machine;
  const stages = [movers, ...gaps.map(({ alive }) => movers.filter(({ plan }) => alive.includes(plan.id)))];
  const passed = new Set<Gap>();
  let wonAt: number | null = null;

  const pass = (hasHappened: (event: ChainEvent) => boolean): void => {
    for (const gap of gaps.filter((each) => !passed.has(each) && hasHappened(each.passed))) {
      passed.add(gap);
    }
  };
  const firstNotPassed = (): number => gaps.findIndex((gap) => !passed.has(gap));
  const alive = (): readonly Thing[] => stages.at(firstNotPassed()) ?? [];

  return {
    touch: (contact) => {
      pass((event) => isTouch(event, contact));
      if (wonAt === null && joins(contact, goal.mover, goal.target)) {
        wonAt = contact.at;
      }
    },
    look: () => pass((event) => hasMovedPast(event, machine)),
    isMoving: () => alive().some((thing) => speedOf(thing) > STILL_SPEED),
    wonAt: () => wonAt,
    stoppedAt: () => (wonAt !== null || firstNotPassed() === -1 ? null : firstNotPassed()),
  };
};
