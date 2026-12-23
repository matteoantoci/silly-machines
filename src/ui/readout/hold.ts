import { STAGE } from '../../model/stage';
import type { Point } from '../../model/level';
import type { StageHandle } from '../stage/Stage';

const HOLD = 3000;
const TOP_CENTRE = { halfWidth: 100, height: 44 } as const;

const isAtTopCentre = ({ x, y }: Point): boolean =>
  Math.abs(x - STAGE.width / 2) <= TOP_CENTRE.halfWidth && y <= TOP_CENTRE.height;

export const watchHold = (stage: StageHandle, onHold: () => void): (() => void) => {
  const watching = new AbortController();
  const passive = { passive: true, signal: watching.signal } as const;
  let finger: number | undefined;
  let timer = 0;

  const letGo = (): void => {
    window.clearTimeout(timer);
    finger = undefined;
  };
  const press = (touch: PointerEvent): void => {
    if (finger === undefined && isAtTopCentre(stage.pointOf(touch))) {
      finger = touch.pointerId;
      timer = window.setTimeout(onHold, HOLD);
    }
  };
  const move = (touch: PointerEvent): void => {
    if (touch.pointerId === finger && !isAtTopCentre(stage.pointOf(touch))) {
      letGo();
    }
  };
  const lift = (touch: PointerEvent): void => {
    if (touch.pointerId === finger) {
      letGo();
    }
  };
  document.addEventListener('pointerdown', press, passive);
  document.addEventListener('pointermove', move, passive);
  document.addEventListener('pointerup', lift, passive);
  document.addEventListener('pointercancel', lift, passive);
  return () => {
    letGo();
    watching.abort();
  };
};
