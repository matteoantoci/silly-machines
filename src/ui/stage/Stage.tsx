import { createSignal, onCleanup } from 'solid-js';
import { fitStage, toStage, type View } from './fit';
import type { Point } from '../../model/level';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

export interface StageHandle {
  readonly view: Accessor<View>;
  readonly pointOf: (touch: { readonly clientX: number; readonly clientY: number }) => Point;
}

const isSameView = (one: View, other: View): boolean =>
  one.width === other.width && one.height === other.height && one.isTurned === other.isTurned;

const placeStage = ({ width, height, isTurned }: View): JSX.CSSProperties => ({
  width: `${width}px`,
  height: `${height}px`,
  transform: isTurned ? `translateX(${height}px) rotate(90deg)` : 'none',
});

interface StageProps {
  readonly takesTouch: (startedAt: number) => boolean;
  readonly children: (stage: StageHandle) => JSX.Element;
}

export const Stage = (props: StageProps): JSX.Element => {
  const [view, setView] = createSignal(fitStage(window.innerWidth, window.innerHeight), { equals: isSameView });
  const stage: StageHandle = {
    view,
    pointOf: ({ clientX, clientY }) => toStage(view(), { x: clientX, y: clientY }),
  };
  const ignoreEarlyTouch = (touch: PointerEvent): void => {
    if (!props.takesTouch(touch.timeStamp)) {
      touch.stopPropagation();
    }
  };
  const observer = new ResizeObserver(([screen]) => {
    if (screen) {
      setView(fitStage(screen.contentRect.width, screen.contentRect.height));
    }
  });
  onCleanup(() => observer.disconnect());
  const prepare = (screen: HTMLElement): void => {
    observer.observe(screen);
    screen.addEventListener('pointerdown', ignoreEarlyTouch, { capture: true, passive: true });
  };
  return (
    <div class="screen" ref={prepare}>
      <div class="stage" style={placeStage(view())}>
        {props.children(stage)}
      </div>
    </div>
  );
};
