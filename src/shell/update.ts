import { registerSW } from 'virtual:pwa-register';
import { inBackground } from '../background';

type Progress = 'none' | 'waiting' | 'installed';

let progress: Progress = 'none';
let isSafe = false;
let registration: ServiceWorkerRegistration | undefined;
let install: (() => Promise<void>) | undefined;

const applyUpdate = (): void => {
  if (!isSafe) {
    return;
  }
  if (progress === 'installed') {
    window.location.reload();
  }
  if (progress === 'waiting' && install) {
    inBackground(install);
  }
};

const reach = (next: Progress): void => {
  progress = next;
  applyUpdate();
};

const checkOnReturn = (): void => {
  const known = registration;
  if (document.visibilityState === 'visible' && known) {
    inBackground(() => known.update());
  }
};

export const watchUpdates = (): void => {
  install = registerSW({
    immediate: true,
    onNeedRefresh: () => reach('waiting'),
    onNeedReload: () => reach('installed'),
    onRegisteredSW: (_url, registered) => {
      registration = registered;
    },
  });
  document.addEventListener('visibilitychange', checkOnReturn);
};

export const openUpdateWindow = (): (() => void) => {
  const close = (): void => {
    isSafe = false;
    document.removeEventListener('pointerdown', close, { capture: true });
  };
  isSafe = true;
  document.addEventListener('pointerdown', close, { capture: true, passive: true });
  applyUpdate();
  return close;
};
