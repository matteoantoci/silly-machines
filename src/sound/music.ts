import { createLoopPlayer, type Loop, type Loudness } from './loop';
import type { Place } from '../model/level';
import type { Engine } from './engine';

export type LoopName = 'workshop' | Place;

export type Loops = Readonly<Partial<Record<LoopName, Loop>>>;

export interface Music {
  readonly play: (name: LoopName) => void;
  readonly setRunning: (isRunning: boolean) => void;
  readonly sleep: () => void;
  readonly wake: () => void;
  readonly update: () => void;
}

interface MusicParts {
  readonly engine: Engine;
  readonly loops: Loops;
  readonly isOn: () => boolean;
  readonly wait: (seconds: number) => Promise<void>;
}

const gainOf = (db: number): number => 10 ** (db / 20);

const WHILE_BUILDING: Loudness = { gain: gainOf(-12), softness: 0.4 };
const DURING_A_RUN: Loudness = { gain: gainOf(-19), softness: 0.15 };
const CHANGE_SECONDS = 0.6;
const GOODBYE_SECONDS = 3;

export const createMusic = ({ engine, loops, isOn, wait }: MusicParts): Music => {
  let name: LoopName = 'workshop';
  let isAsleep = false;
  const { update, turnTo } = createLoopPlayer({
    engine,
    wait,
    loudness: WHILE_BUILDING,
    wanted: () => (isAsleep || !isOn() ? undefined : loops[name]),
    fadeSeconds: () => (isAsleep ? GOODBYE_SECONDS : CHANGE_SECONDS),
  });
  engine.onTap(update);
  return {
    update,
    play: (next) => {
      name = next;
      update();
    },
    setRunning: (isRunning) => turnTo(isRunning ? DURING_A_RUN : WHILE_BUILDING),
    sleep: () => {
      isAsleep = true;
      update();
    },
    wake: () => {
      if (isAsleep) {
        isAsleep = false;
        name = 'workshop';
        update();
      }
    },
  };
};
