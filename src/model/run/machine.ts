import {
  ActiveEvents,
  CoefficientCombineRule,
  ColliderDesc,
  EventQueue,
  JointData,
  RevoluteImpulseJoint,
  RigidBodyDesc,
  RigidBodyType,
  World,
  type RigidBody,
} from '@dimforge/rapier2d-deterministic-compat';
import { planBodies } from './plan';
import type { Level, Placement } from '../level';
import type { BodyPlan } from './body-plan';
import type { Material } from './material';
import type { Shape } from './shape';

export const UNIT = 50;
export const STEPS_PER_SECOND = 120;
export const GRAVITY = 1100;

const SETTLE_STEPS = 90;
const LATCH = 0.01;
const TOWER_LAYER = 0x0002_ffff;
const NOT_THE_TOWER = 0x0001_fffd;
const EVERYTHING = 0xffff_ffff;

const LAYERS = { any: EVERYTHING, ground: NOT_THE_TOWER, tower: TOWER_LAYER } as const;
const GRIPS = {
  average: CoefficientCombineRule.Average,
  min: CoefficientCombineRule.Min,
  max: CoefficientCombineRule.Max,
} as const;

export interface Thing {
  readonly plan: BodyPlan;
  readonly body: RigidBody;
  readonly isMover: boolean;
}

export interface Contact {
  readonly at: number;
  readonly sides: readonly [Thing, Thing];
  readonly speed: number;
}

export interface Machine {
  readonly world: World;
  readonly movers: readonly Thing[];
  readonly find: (id: string) => Thing | undefined;
  readonly speedOf: (thing: Thing) => number;
  readonly step: (at: number, onContact: (contact: Contact) => void) => void;
  readonly free: () => void;
}

const outline = (points: readonly { x: number; y: number }[]): ColliderDesc => {
  const collider = ColliderDesc.convexHull(new Float32Array(points.flatMap(({ x, y }) => [x / UNIT, y / UNIT])));
  if (!collider) {
    throw new Error('This outline has no area');
  }
  return collider;
};

const block = ({ x, y, width, height, round }: Extract<Shape, { form: 'block' }>): ColliderDesc => {
  const halfWidth = (width / 2 - round) / UNIT;
  const halfHeight = (height / 2 - round) / UNIT;
  const collider =
    round > 0
      ? ColliderDesc.roundCuboid(halfWidth, halfHeight, round / UNIT)
      : ColliderDesc.cuboid(halfWidth, halfHeight);
  return collider.setTranslation(x / UNIT, y / UNIT);
};

const outlineOf = (shape: Shape): ColliderDesc => {
  if (shape.form === 'block') {
    return block(shape);
  }
  if (shape.form === 'disc') {
    return ColliderDesc.ball(shape.radius / UNIT).setTranslation(shape.x / UNIT, shape.y / UNIT);
  }
  return outline(shape.points);
};

const colliderOf = (shape: Shape, { material, layer }: BodyPlan): ColliderDesc => {
  const { friction, bounce, density, grip, isSpringy } = material;
  return outlineOf(shape)
    .setFriction(friction)
    .setRestitution(bounce)
    .setDensity(density)
    .setFrictionCombineRule(GRIPS[grip])
    .setRestitutionCombineRule(isSpringy ? CoefficientCombineRule.Max : CoefficientCombineRule.Average)
    .setCollisionGroups(LAYERS[layer])
    .setActiveEvents(ActiveEvents.COLLISION_EVENTS);
};

const freeBody = ({ drag, spinDrag }: Material): RigidBodyDesc =>
  RigidBodyDesc.dynamic().setCcdEnabled(true).setLinearDamping(drag).setAngularDamping(spinDrag);

const bodyOf = ({ motion, material, x, y }: BodyPlan): RigidBodyDesc => {
  const bodies = {
    fixed: () => RigidBodyDesc.fixed(),
    carried: () => RigidBodyDesc.kinematicPositionBased(),
    free: () => freeBody(material),
    held: () => freeBody(material),
  } as const;
  return bodies[motion]().setTranslation(x / UNIT, y / UNIT);
};

const hinge = (world: World, { body, plan }: Thing, tilt: number): (() => void) => {
  const foot = world.createRigidBody(RigidBodyDesc.fixed().setTranslation(plan.x / UNIT, plan.y / UNIT));
  const joint = world.createImpulseJoint(JointData.revolute({ x: 0, y: 0 }, { x: 0, y: 0 }), foot, body, true);
  if (!(joint instanceof RevoluteImpulseJoint)) {
    throw new TypeError('A hinge is a revolute joint');
  }
  joint.setLimits(0, tilt);
  let isLatched = false;
  return () => {
    if (!isLatched && body.rotation() > tilt - LATCH) {
      isLatched = true;
      joint.setLimits(tilt - LATCH, tilt);
    }
  };
};

const createWorld = (): World => {
  const world = new World({ x: 0, y: GRAVITY / UNIT });
  world.timestep = 1 / STEPS_PER_SECOND;
  world.numSolverIterations = 8;
  return world;
};

const isMover = ({ part, motion }: BodyPlan): boolean => part !== null || motion === 'free' || motion === 'held';

const assemble = (world: World, plans: readonly BodyPlan[]) => {
  const things = new Map<string, Thing>();
  const owners = new Map<number, Thing>();
  const latches: (() => void)[] = [];
  const add = (plan: BodyPlan): void => {
    const thing = { plan, body: world.createRigidBody(bodyOf(plan)), isMover: isMover(plan) };
    things.set(plan.id, thing);
    for (const shape of plan.shapes) {
      owners.set(world.createCollider(colliderOf(shape, plan), thing.body).handle, thing);
    }
    if (plan.hinge !== null) {
      latches.push(hinge(world, thing, plan.hinge));
    }
  };
  plans.forEach(add);
  return { things, owners, latches };
};

const settle = (movers: readonly Thing[], step: Machine['step']): void => {
  const held = movers.filter(({ plan }) => plan.motion === 'held');
  for (const { body } of held) {
    body.setBodyType(RigidBodyType.Fixed, true);
  }
  for (let i = 0; i < SETTLE_STEPS; i += 1) {
    step(0, () => undefined);
  }
  for (const { body } of held) {
    body.setBodyType(RigidBodyType.Dynamic, true);
  }
};

const createStep = (
  world: World,
  events: EventQueue,
  { owners, latches }: Pick<ReturnType<typeof assemble>, 'owners' | 'latches'>
) => {
  const movers = [...new Set(owners.values())].filter((thing) => thing.isMover);
  const speeds = new Map<Thing, number>();
  const speedOf = (thing: Thing): number => speeds.get(thing) ?? 0;
  const step: Machine['step'] = (at, onContact) => {
    world.step(events);
    events.drainCollisionEvents((one, two, isStart) => {
      const a = owners.get(one);
      const b = owners.get(two);
      if (isStart && a && b) {
        onContact({ at, sides: [a, b], speed: Math.max(speedOf(a), speedOf(b)) });
      }
    });
    for (const mover of movers) {
      const { x, y } = mover.body.linvel();
      speeds.set(mover, Math.hypot(x, y) * UNIT);
    }
    for (const latch of latches) {
      latch();
    }
  };
  return { movers, speedOf, step };
};

export const buildMachine = (level: Level, placement: Placement): Machine => {
  const world = createWorld();
  const events = new EventQueue(true);
  const { things, owners, latches } = assemble(world, planBodies(level, placement));
  const { movers, speedOf, step } = createStep(world, events, { owners, latches });
  settle(movers, step);
  return {
    world,
    movers,
    find: (id) => things.get(id),
    speedOf,
    step,
    free: () => {
      events.free();
      world.free();
    },
  };
};
