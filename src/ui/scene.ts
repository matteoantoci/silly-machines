import { createSignal, onSettled } from 'solid-js';
import { startClock } from './level/clock';
import type { Cue } from '../model/cue';
import type { Accessor } from 'solid-js';

interface TimedScene {
  readonly seconds: number;
  readonly cues?: readonly Cue[];
  readonly onCue?: (cue: Cue) => void;
  readonly onDone: () => void;
}

export const startScene = (
  { seconds, cues = [], onCue = () => undefined, onDone }: TimedScene,
  onFrame: (time: number) => void
): (() => void) => {
  let heardUntil = -1;
  const clock = startClock((now) => {
    onFrame(Math.min(now, seconds));
    cues.filter(({ at }) => at > heardUntil && at <= now).forEach(onCue);
    heardUntil = now;
    if (now >= seconds) {
      clock.stop();
      onDone();
    }
  });
  return clock.stop;
};

export const playScene = (scene: TimedScene): Accessor<number> => {
  const [time, setTime] = createSignal(0);
  onSettled(() => startScene(scene, setTime));
  return time;
};
