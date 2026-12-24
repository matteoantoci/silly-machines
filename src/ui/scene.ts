import { createSignal, onSettled } from 'solid-js';
import { startClock } from './level/clock';
import { moveOn, START, type Pause } from './playhead';
import type { Cue } from '../model/cue';
import type { Accessor } from 'solid-js';

export interface TimedScene {
  readonly seconds: number;
  readonly pauses?: readonly Pause[];
  readonly cues?: readonly Cue[];
  readonly onCue?: (cue: Cue) => void;
  readonly onDone: () => void;
}

export const startScene = (
  { seconds, pauses = [], cues = [], onCue = () => undefined, onDone }: TimedScene,
  onFrame: (time: number) => void
): (() => void) => {
  let heardUntil = -1;
  let clockBefore = 0;
  let head = START;
  const clock = startClock((now) => {
    head = moveOn(head, now - clockBefore, pauses);
    clockBefore = now;
    const { time } = head;
    onFrame(Math.min(time, seconds));
    cues.filter(({ at }) => at > heardUntil && at <= time).forEach(onCue);
    heardUntil = time;
    if (time >= seconds) {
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
