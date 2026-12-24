import { createMemo, createSignal, onSettled } from 'solid-js';
import { startScene, type TimedScene } from '../scene';
import { breathNow } from './breath';
import type { Picture } from '../professor/clips';
import type { createTakes } from '../professor/takes';
import type { NightScene } from './goodbye-motion';
import type { Accessor } from 'solid-js';

interface NightPlay extends Omit<TimedScene, 'pauses'> {
  readonly takes: ReturnType<typeof createTakes>;
  readonly sceneAt: (t: number) => NightScene;
}

interface NightStage {
  readonly scene: Accessor<NightScene>;
  readonly picture: Accessor<Picture | null>;
}

export const playNight = ({ takes, sceneAt, ...timed }: NightPlay): NightStage => {
  const [time, setTime] = createSignal(0);
  const [picture, setPicture] = createSignal<Picture | null>(null, {
    equals: (one, other) => one?.image === other?.image,
  });
  const [breath, setBreath] = createSignal(breathNow());
  onSettled(() =>
    startScene({ ...timed, pauses: takes.pauses }, (t) => {
      setPicture(takes.play(t));
      setTime(t);
      setBreath(breathNow());
    })
  );
  const scene = createMemo(() => {
    const now = sceneAt(time());
    return { ...now, breath: now.breath * breath() };
  });
  return { scene, picture };
};
