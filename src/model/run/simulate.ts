import { createChain } from './chain';
import { createFinish } from './finish';
import { createHitSounds } from './hit-sounds';
import { buildMachine, STEPS_PER_SECOND, type Contact, type Machine } from './machine';
import { createReactions, type Happenings, type Reactions } from './reactions';
import { createRecording, FRAMES_PER_SECOND, type Positions } from './recording';
import { createEnding } from './ride';
import { createRollSounds } from './roll-sounds';
import type { Cue } from '../cue';
import type { Level, Placement, Point } from '../level';

const MAX_SECONDS = 18;
const STEPS_PER_FRAME = STEPS_PER_SECOND / FRAMES_PER_SECOND;

export interface Run extends Happenings {
  readonly seconds: number;
  readonly stoppedAt: number | null;
  readonly wonAt: number | null;
  readonly endingAt: number | null;
  readonly cues: readonly Cue[];
  readonly positionsAt: (t: number) => Positions;
  readonly watchAt: (t: number) => Point;
}

const lastCues = ({ ending }: Level, endingAt: number | null, seconds: number): readonly Cue[] =>
  endingAt === null
    ? [{ at: seconds, sound: 'whistle' }]
    : ending.cues.map((cue): Cue => Object.assign({}, cue, { at: endingAt + cue.at }));

const connect = (level: Level, machine: Machine) => {
  const cues: Cue[] = [{ at: 0, sound: 'roll', seconds: 0.8 }];
  const play = (cue: Cue): void => {
    cues.push(cue);
  };
  const chain = createChain(level, machine);
  const reactions: Reactions = createReactions(level, machine, play);
  const hear = createHitSounds(play);
  const listenToCarts = createRollSounds(machine, play);
  const celebrate = createEnding(level, machine);
  const touch = (contact: Contact): void => {
    chain.touch(contact);
    reactions.touch(contact);
    hear(contact);
  };
  const advance = (time: number): void => {
    reactions.work(time);
    celebrate(time, chain.wonAt());
    machine.step(time, touch);
    chain.look();
    listenToCarts(time);
  };
  return { cues, chain, reactions, advance };
};

export const simulate = (level: Level, placement: Placement, inspect: (machine: Machine) => void): Run => {
  const machine = buildMachine(level, placement);
  const { cues, chain, reactions, advance } = connect(level, machine);
  const recording = createRecording(machine.movers, MAX_SECONDS);
  const isOver = createFinish(level.ending, chain, reactions);
  const record = (step: number): void => {
    if (step % STEPS_PER_FRAME === 0) {
      recording.add();
    }
  };
  let seconds = 0;
  record(0);
  for (let step = 1; step <= MAX_SECONDS * STEPS_PER_SECOND && !isOver(seconds); step += 1) {
    seconds = step / STEPS_PER_SECOND;
    advance(seconds);
    inspect(machine);
    record(step);
  }
  machine.free();
  const wonAt = chain.wonAt();
  const endingAt = wonAt === null ? null : wonAt + level.ending.delay;
  return {
    ...reactions.happenings,
    seconds,
    stoppedAt: chain.stoppedAt(),
    wonAt,
    endingAt,
    cues: [...cues, ...lastCues(level, endingAt, seconds)].toSorted((a, b) => a.at - b.at),
    positionsAt: recording.positionsAt,
    watchAt: recording.watchAt(level.watch),
  };
};
