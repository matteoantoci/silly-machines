import { createSignal, onSettled } from 'solid-js';
import { fitStage, toStage, type View } from './fit';
import type { Point } from '../../model/level';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

export interface StageHandle {
  readonly view: Accessor<View>;
  readonly pointOf: (touch: { readonly clientX: number; readonly clientY: number }) => Point;
}

const fitWindow = (): View => fitStage(window.innerWidth, window.innerHeight);

export const Stage = (props: { readonly children: (stage: StageHandle) => JSX.Element }): JSX.Element => {
  const [view, setView] = createSignal(fitWindow());
  const stage: StageHandle = {
    view,
    pointOf: ({ clientX, clientY }) => toStage(view(), { x: clientX, y: clientY }),
  };
  const refit = (): void => {
    setView(fitWindow());
  };
  onSettled(() => {
    window.addEventListener('resize', refit);
    return () => window.removeEventListener('resize', refit);
  });
  return <div class="stage">{props.children(stage)}</div>;
};
