import { JointData, RigidBodyType, type ImpulseJoint } from '@dimforge/rapier2d-deterministic-compat';
import { frameAt, type Ending, type Ride } from '../ending';
import { GRAVITY, UNIT, type Machine, type Thing } from './machine';
import type { Level, Point } from '../level';

const EASE = 0.22;
const LIE_SHARE = 0.4;
const AWAY = { x: 220 / UNIT, y: 380 / UNIT } as const;
const AROUND_THE_WISH = 34;

interface Landing {
  readonly place: Point;
  readonly others: readonly Thing[];
}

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

type Celebrate = (time: number, wonAt: number | null) => void;

const stopTouching = (body: Thing['body']): void => {
  for (let i = 0; i < body.numColliders(); i += 1) {
    body.collider(i).setSensor(true);
  }
};

const sendAway = (movers: readonly Thing[], left: number): void => {
  const isInTheWay = ({ body }: Thing): boolean => body.translation().x > left && body.linvel().x > -AWAY.x / 2;
  for (const { body } of movers.filter(isInTheWay)) {
    body.setLinvel({ x: -AWAY.x, y: -AWAY.y }, true);
  }
};

const createRest = ({ delay }: Ending, { body }: Thing, { place, others }: Landing): Celebrate => {
  const grabAt = delay * LIE_SHARE;
  let from: (Point & { readonly angle: number }) | null = null;
  const grab = (): Point & { readonly angle: number } => {
    const { x, y } = body.translation();
    const angle = body.rotation();
    body.setBodyType(RigidBodyType.KinematicPositionBased, true);
    stopTouching(body);
    return { x, y, angle };
  };
  return (time, wonAt) => {
    const seconds = wonAt === null ? -1 : time - wonAt - grabAt;
    if (seconds < 0) {
      return;
    }
    from ??= grab();
    sendAway(others, (place.x - AROUND_THE_WISH) / UNIT);
    const u = Math.min(1, seconds / (delay - grabAt));
    const share = u * u * (3 - 2 * u);
    body.setNextKinematicTranslation({
      x: from.x + (place.x / UNIT - from.x) * share,
      y: from.y + (place.y / UNIT - from.y) * share,
    });
    body.setNextKinematicRotation(from.angle * (1 - share));
  };
};

const footOf = ({ pieces }: Level): Point => {
  const { x, base } = pieces.find((piece) => piece.kind === 'character') ?? { x: 0, base: 0 };
  return { x, y: base };
};

export const createEnding = (level: Level, machine: Machine): Celebrate => {
  const { ending, goal } = level;
  const carrier = machine.find(goal.target);
  const rider = machine.find(goal.mover);
  if (ending.rest && rider) {
    const foot = footOf(level);
    const others = machine.movers.filter((thing) => thing !== rider && thing.plan.part === null);
    return createRest(ending, rider, { place: { x: foot.x + ending.rest.x, y: foot.y + ending.rest.y }, others });
  }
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
