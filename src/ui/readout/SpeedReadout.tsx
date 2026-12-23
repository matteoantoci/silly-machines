import { createEffect, createSignal, onSettled, Show } from 'solid-js';
import { watchFrames, type FrameReport } from './frames';
import { watchHold } from './hold';
import { readRunTimes } from './run-time';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const inMs = (time: number): string => `${Math.round(time)} ms`;

const describeFrames = ({ fps, slow, count, longest }: FrameReport): string =>
  `${Math.round(fps)} fps · ${slow} slow of ${count} · longest ${inMs(longest)}`;

const describeRuns = (times: readonly number[]): string =>
  times.length === 0 ? 'no run yet' : `run ${inMs(times.at(-1) ?? 0)} · longest ${inMs(Math.max(...times))}`;

export const SpeedReadout = (props: { readonly stage: StageHandle }): JSX.Element => {
  const [isOpen, setIsOpen] = createSignal(false);
  const [text, setText] = createSignal('');

  const toggle = (): void => {
    setText('…');
    setIsOpen((wasOpen) => !wasOpen);
  };
  const showSpeed = (report: FrameReport): void => {
    setText(`${describeFrames(report)}\n${describeRuns(readRunTimes())}`);
  };

  onSettled(() => watchHold(props.stage, toggle));
  createEffect(isOpen, (open) => (open ? watchFrames(showSpeed) : undefined));
  return (
    <Show when={isOpen()}>
      <output class="speed-readout">{text()}</output>
    </Show>
  );
};
