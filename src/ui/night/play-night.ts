import { createMemo, createSignal, onCleanup, onSettled } from 'solid-js';
import { startScene, type TimedScene } from '../scene';
import { breathNow } from './breath';
import type { Cue, PlayCue } from '../../model/cue';
import type { Picture } from '../professor/clips';
import type { createTakes } from '../professor/takes';
import type { NightScene } from './goodbye-motion';
import type { Accessor } from 'solid-js';

interface NightPlay extends Omit<TimedScene, 'pauses' | 'onCue'> {
  readonly onCue: PlayCue;
  readonly takes: ReturnType<typeof createTakes>;
  readonly sceneAt: (t: number) => NightScene;
}

interface NightStage {
  readonly scene: Accessor<NightScene>;
  readonly picture: Accessor<Picture | null>;
}

export const playNight = ({ takes, sceneAt, onCue, ...timed }: NightPlay): NightStage => {
  const [time, setTime] = createSignal(0);
  const [picture, setPicture] = createSignal<Picture | null>(null, {
    equals: (one, other) => one?.image === other?.image,
  });
  const [breath, setBreath] = createSignal(breathNow());
  const hushes: (() => void)[] = [];
  onCleanup(() => hushes.forEach((hush) => hush()));
  const playCue = (cue: Cue): void => {
    hushes.push(onCue(cue));
  };
  onSettled(() =>
    startScene({ ...timed, pauses: takes.pauses, onCue: playCue }, (t) => {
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
