import { inBackground } from '../background';

export interface Updater {
  readonly offer: (install: () => Promise<void>) => void;
  readonly takeControl: () => void;
  readonly openWindow: () => void;
  readonly closeWindow: () => void;
}

export const createUpdater = (reload: () => void): Updater => {
  let install: (() => Promise<void>) | undefined;
  let isWindowOpen = false;
  let isAsked = false;
  let isInControl = false;
  const apply = (): void => {
    if (isInControl && (isAsked || isWindowOpen)) {
      reload();
    } else if (install && isWindowOpen) {
      isAsked = true;
      inBackground(install);
    }
  };
  return {
    offer: (next) => {
      install = next;
      apply();
    },
    takeControl: () => {
      isInControl = true;
      apply();
    },
    openWindow: () => {
      isWindowOpen = true;
      apply();
    },
    closeWindow: () => {
      isWindowOpen = false;
    },
  };
};
