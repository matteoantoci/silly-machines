import { createSignal, onSettled } from 'solid-js';
import { watchFrames, type FrameReport } from './frames';
import { readRunTimes } from './run-time';
import type { JSX } from '@solidjs/web';

const inMs = (time: number): string => `${Math.round(time)} ms`;

const describeFrames = ({ fps, slow, count, longest }: FrameReport): string =>
  `${Math.round(fps)} fps · ${slow} slow of ${count} · longest ${inMs(longest)}`;

const describeRuns = (times: readonly number[]): string =>
  times.length === 0 ? 'no run yet' : `run ${inMs(times.at(-1) ?? 0)} · longest ${inMs(Math.max(...times))}`;

export const SpeedReadout = (): JSX.Element => {
  const [text, setText] = createSignal('…');
  onSettled(() => watchFrames((report) => setText(`${describeFrames(report)}\n${describeRuns(readRunTimes())}`)));
  return <output class="speed-readout">{text()}</output>;
};
