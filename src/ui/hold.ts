import { createSignal, onCleanup } from 'solid-js';
import type { Accessor } from 'solid-js';

interface Hold {
  readonly press: (finger: number) => void;
  readonly lift: (finger: number) => void;
  readonly stop: () => void;
}

export const createHold = (time: number, onHold: () => void): Hold => {
  let holding: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = (): void => {
    clearTimeout(timer);
    holding = null;
  };
  return {
    press: (finger) => {
      if (holding === null) {
        holding = finger;
        timer = setTimeout(onHold, time);
      }
    },
    lift: (finger) => {
      if (finger === holding) {
        stop();
      }
    },
    stop,
  };
};

type OnTouch = (touch: PointerEvent & { readonly currentTarget: Element }) => void;

export interface HeldElement {
  readonly isHeld: Accessor<boolean>;
  readonly touches: {
    readonly onPointerDown: OnTouch;
    readonly onPointerUp: OnTouch;
    readonly onPointerCancel: OnTouch;
    readonly onContextMenu: (event: Event) => void;
  };
}

export const holdElement = (time: number, onHold: () => void): HeldElement => {
  const [isHeld, setIsHeld] = createSignal(false);
  const hold = createHold(time, () => {
    setIsHeld(false);
    onHold();
  });
  onCleanup(hold.stop);
  const lift: OnTouch = ({ pointerId }) => {
    hold.lift(pointerId);
    setIsHeld(false);
  };
  return {
    isHeld,
    touches: {
      onPointerDown: ({ pointerId, currentTarget }) => {
        currentTarget.setPointerCapture(pointerId);
        hold.press(pointerId);
        setIsHeld(true);
      },
      onPointerUp: lift,
      onPointerCancel: lift,
      onContextMenu: (event) => event.preventDefault(),
    },
  };
};
