import { PARTS, PULL_SECONDS, SPARK, WIND_SECONDS, WIRE_SECONDS, type Reaction, type Start } from '../parts';
import { createKicks, kickAway } from './kicks';
import { UNIT, type Contact, type Machine, type Thing } from './machine';
import { pull } from './pull';
import { createSplashes, type Splash } from './splashes';
import { blow } from './wind';
import type { Cue } from '../cue';
import type { Level, Link } from '../level';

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
  readonly pullAt: ReadonlyMap<string, number>;
  readonly squashes: ReadonlyMap<string, readonly Squash[]>;
  readonly kicksAt: ReadonlyMap<string, readonly number[]>;
  readonly splashes: ReadonlyMap<string, readonly Splash[]>;
}

export interface Reactions {
  readonly happenings: Happenings;
  readonly touch: (contact: Contact) => void;
  readonly work: (time: number) => void;
  readonly isBusy: (time: number) => boolean;
}

type Play = (cue: Cue) => void;
interface Trigger {
  readonly start: Start;
  readonly at: number;
  readonly toucher: Thing | null;
}

type React = (id: string, trigger: Trigger) => void;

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

const move = (thing: Thing, { hop: jump, kick }: Reaction, toucher: Thing | null): void => {
  if (jump) {
    hop(thing, jump);
  }
  if (kick && toucher) {
    kickAway(thing, toucher, kick);
  }
};

const createParts = (machine: Machine, play: Play) => {
  const windAt = new Map<string, number>();
  const pullAt = new Map<string, number>();
  const fields = { wind: windAt, pull: pullAt } as const;
  const { kicksAt, hasKicked, kick } = createKicks();
  const act = (thing: Thing, reaction: Reaction, { at, toucher }: Trigger): void => {
    if (reaction.kick) {
      kick(thing, toucher, at);
    }
    move(thing, reaction, toucher);
  };
  const react: React = (id, trigger) => {
    const { start, at, toucher } = trigger;
    const thing = machine.find(id);
    const reaction = reactionOf(thing, start);
    if (!reaction || windAt.has(id) || pullAt.has(id) || (thing && hasKicked(thing, toucher))) {
      return;
    }
    for (const cue of reaction.cues) {
      play({ ...cue, at: at + cue.at });
    }
    if (reaction.field) {
      fields[reaction.field].set(id, at);
    }
    if (thing) {
      act(thing, reaction, trigger);
    }
  };
  const workAll = (time: number): void => {
    for (const [id, since] of windAt) {
      blow(machine.find(id), machine, time - since);
    }
    for (const [id, since] of pullAt) {
      pull(machine.find(id), machine, time - since);
    }
  };
  return { windAt, pullAt, kicksAt, react, workAll };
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
      react(to, { start: 'power', at: time, toucher: null });
    }
  };
  return { pressedAt, poweredAt, press, deliver };
};

const isRunning = (starts: ReadonlyMap<string, number>, seconds: number, time: number): boolean =>
  [...starts.values()].some((at) => time < at + seconds);

const isLoose = ({ isMover, plan }: Thing): boolean => isMover && plan.part === null;

export const createReactions = ({ links }: Level, machine: Machine, play: Play): Reactions => {
  const { windAt, pullAt, kicksAt, react, workAll } = createParts(machine, play);
  const { pressedAt, poweredAt, press, deliver } = createWires(links, react, play);
  const squashes = new Map<string, readonly Squash[]>();

  const squash = ({ plan }: Thing, { at, speed }: Contact): void => {
    if (plan.material.isSoft && speed > SOFT_TOUCH) {
      const hits = squashes.get(plan.id) ?? [];
      squashes.set(plan.id, [...hits, { at, power: Math.min(1, speed / FULL_SQUASH) }]);
    }
  };

  const { splashes, splash } = createSplashes(play);

  return {
    happenings: { pressedAt, poweredAt, windAt, pullAt, squashes, kicksAt, splashes },
    touch: (contact) => {
      const [a, b] = contact.sides;
      const touches = [
        { thing: a, toucher: b },
        { thing: b, toucher: a },
      ];
      for (const { thing, toucher } of touches.filter((each) => isLoose(each.toucher))) {
        press(thing.plan.id, contact.at);
        squash(thing, contact);
        splash(thing, toucher, contact);
        react(thing.plan.id, { start: 'touch', at: contact.at, toucher });
      }
    },
    work: (time) => {
      deliver(time);
      workAll(time);
    },
    isBusy: (time) =>
      isRunning(pressedAt, WIRE_SECONDS + POWER_SECONDS, time) ||
      isRunning(windAt, WIND_SECONDS, time) ||
      isRunning(pullAt, PULL_SECONDS, time),
  };
};
