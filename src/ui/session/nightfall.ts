import { createSignal } from 'solid-js';
import type { SessionAnswer, SessionEvent } from '../../model/session';
import type { StateStore } from './session-state';
import type { Accessor } from 'solid-js';

interface Nightfall {
  readonly fades: Accessor<boolean>;
  readonly showWorkshop: (isShown: boolean) => void;
  readonly check: () => void;
  readonly endFade: () => void;
}

export const createNightfall = (
  { current, time }: Pick<StateStore, 'current' | 'time'>,
  apply: (event: SessionEvent) => SessionAnswer
): Nightfall => {
  const [fades, setFades] = createSignal(false);
  let isWorkshopShown = false;
  const check = (): void => {
    const before = current();
    if (isWorkshopShown && apply({ type: 'title-show', ...time() }).state !== before) {
      setFades(true);
    }
  };
  return {
    fades,
    showWorkshop: (isShown) => {
      isWorkshopShown = isShown;
      check();
    },
    check,
    endFade: () => setFades(false),
  };
};
