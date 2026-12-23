import { JointData, type ImpulseJoint } from '@dimforge/rapier2d-deterministic-compat';
import { frameAt, type Ending, type Ride } from '../ending';
import { GRAVITY, UNIT, type Machine, type Thing } from './machine';
import type { Level } from '../level';

const EASE = 0.22;

const carry = ({ body, plan }: Thing, { path, lean }: Ride, frame: number): void => {
  const { x, y } = path[frame] ?? { x: 0, y: 0 };
  const now = body.translation();
  const angle = lean.angle * Math.max(0, Math.min(1, x / lean.at));
  body.setNextKinematicTranslation({
    x: now.x + ((plan.x + x) / UNIT - now.x) * EASE,
    y: now.y + ((plan.y + y) / UNIT - now.y) * EASE,
  });
  body.setNextKinematicRotation(body.rotation() + (angle - body.rotation()) * EASE);
};

const hold = ({ world }: Machine, carrier: Thing, rider: Thing): ImpulseJoint => {
  const from = carrier.body.translation();
  const to = rider.body.translation();
  const offset = { x: to.x - from.x, y: to.y - from.y };
  const joint = JointData.fixed(offset, 0, { x: 0, y: 0 }, rider.body.rotation());
  return world.createImpulseJoint(joint, carrier.body, rider.body, true);
};

const toss = (carrier: Thing, { body }: Thing, { speed, landing }: Ride['toss']): void => {
  const airSeconds = (2 * speed) / GRAVITY;
  const way = (carrier.plan.x + landing) / UNIT - body.translation().x;
  body.setLinvel({ x: way / airSeconds, y: -speed / UNIT }, true);
  body.setAngularDamping(0);
  body.setAngvel(-body.rotation() / airSeconds, true);
};

const createRide = (ending: Ending, ride: Ride, machine: Machine) => {
  const tossAt = ending.frames[ride.toss.frame] ?? 0;
  let grip: ImpulseJoint | null = null;
  let isTossed = false;
  const letGo = (carrier: Thing, rider: Thing): void => {
    if (grip) {
      machine.world.removeImpulseJoint(grip, true);
    }
    toss(carrier, rider, ride.toss);
    isTossed = true;
  };
  return (seconds: number, carrier: Thing, rider: Thing): void => {
    if (seconds < tossAt) {
      grip ??= hold(machine, carrier, rider);
    } else if (!isTossed) {
      letGo(carrier, rider);
    }
    const isCatching = seconds > tossAt + ride.catchSeconds;
    carry(carrier, ride, isCatching ? ride.path.length - 1 : frameAt(ending, seconds));
  };
};

export const createEnding = (
  { ending, goal }: Level,
  machine: Machine
): ((time: number, wonAt: number | null) => void) => {
  const carrier = machine.find(goal.target);
  const rider = machine.find(goal.mover);
  if (!ending.ride || !carrier || !rider) {
    return () => undefined;
  }
  const ride = createRide(ending, ending.ride, machine);
  return (time, wonAt) => {
    const seconds = wonAt === null ? -1 : time - wonAt - ending.delay;
    if (seconds >= 0) {
      ride(seconds, carrier, rider);
    }
  };
};
