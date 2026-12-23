import { PARTS, SPARK, WIND_SECONDS, type Reaction, type Start } from '../parts';
import { UNIT, type Contact, type Machine, type Thing } from './machine';
import { blow } from './wind';
import type { Cue } from '../cue';
import type { Level, Link } from '../level';

const WIRE_SECONDS = 0.5;
const POWER_SECONDS = 1.6;
const SOFT_TOUCH = 60;
const FULL_SQUASH = 480;

interface Squash {
  readonly at: number;
  readonly power: number;
}

export interface Happenings {
  readonly pressedAt: ReadonlyMap<string, number>;
  readonly poweredAt: ReadonlyMap<string, number>;
  readonly windAt: ReadonlyMap<string, number>;
  readonly squashes: ReadonlyMap<string, readonly Squash[]>;
}

export interface Reactions {
  readonly happenings: Happenings;
  readonly touch: (contact: Contact) => void;
  readonly work: (time: number) => void;
  readonly isBusy: (time: number) => boolean;
}

type Play = (cue: Cue) => void;
type React = (id: string, start: Start, at: number) => void;

const hop = ({ body }: Thing, { speed, spin }: NonNullable<Reaction['hop']>): void => {
  body.applyImpulse({ x: 0, y: -(speed / UNIT) * body.mass() }, true);
  body.applyTorqueImpulse(spin * body.mass(), true);
};

const reactionOf = (thing: Thing | undefined, start: Start): Reaction | undefined => {
  if (!thing?.plan.part) {
    return start === 'power' ? SPARK : undefined;
  }
  const { name, starts } = thing.plan.part;
  return starts === start ? PARTS[name].reactions[start] : undefined;
};

const createParts = (machine: Machine, play: Play) => {
  const windAt = new Map<string, number>();
  const react: React = (id, start, at) => {
    const thing = machine.find(id);
    const reaction = reactionOf(thing, start);
    if (!reaction || windAt.has(id)) {
      return;
    }
    for (const cue of reaction.cues) {
      play({ ...cue, at: at + cue.at });
    }
    if (reaction.isBlowing) {
      windAt.set(id, at);
    }
    if (thing && reaction.hop) {
      hop(thing, reaction.hop);
    }
  };
  const blowAll = (time: number): void => {
    for (const [id, since] of windAt) {
      blow(machine.find(id), machine, time - since);
    }
  };
  return { windAt, react, blowAll };
};

const createWires = (links: readonly Link[], react: React, play: Play) => {
  const pressedAt = new Map<string, number>();
  const poweredAt = new Map<string, number>();
  const press = (id: string, at: number): void => {
    if (!pressedAt.has(id) && links.some(({ button }) => button === id)) {
      pressedAt.set(id, at);
      play({ at, sound: 'click' });
    }
  };
  const isReady = ({ button, to }: Link, time: number): boolean =>
    !poweredAt.has(to) && time >= (pressedAt.get(button) ?? Infinity) + WIRE_SECONDS;
  const deliver = (time: number): void => {
    for (const { to } of links.filter((link) => isReady(link, time))) {
      poweredAt.set(to, time);
      react(to, 'power', time);
    }
  };
  return { pressedAt, poweredAt, press, deliver };
};

const isRunning = (starts: ReadonlyMap<string, number>, seconds: number, time: number): boolean =>
  [...starts.values()].some((at) => time < at + seconds);

const isLoose = ({ isMover, plan }: Thing): boolean => isMover && plan.part === null;

export const createReactions = ({ links }: Level, machine: Machine, play: Play): Reactions => {
  const { windAt, react, blowAll } = createParts(machine, play);
  const { pressedAt, poweredAt, press, deliver } = createWires(links, react, play);
  const squashes = new Map<string, readonly Squash[]>();

  const squash = ({ plan }: Thing, { at, speed }: Contact): void => {
    if (plan.material.isSoft && speed > SOFT_TOUCH) {
      const hits = squashes.get(plan.id) ?? [];
      squashes.set(plan.id, [...hits, { at, power: Math.min(1, speed / FULL_SQUASH) }]);
    }
  };

  return {
    happenings: { pressedAt, poweredAt, windAt, squashes },
    touch: (contact) => {
      const [a, b] = contact.sides;
      const touched = [isLoose(b) ? a : null, isLoose(a) ? b : null].filter((thing) => thing !== null);
      for (const thing of touched) {
        press(thing.plan.id, contact.at);
        squash(thing, contact);
        react(thing.plan.id, 'touch', contact.at);
      }
    },
    work: (time) => {
      deliver(time);
      blowAll(time);
    },
    isBusy: (time) => isRunning(pressedAt, WIRE_SECONDS + POWER_SECONDS, time) || isRunning(windAt, WIND_SECONDS, time),
  };
};
