import { registerSW } from 'virtual:pwa-register';
import { inBackground } from '../background';
import { createUpdater } from './updater';

const updater = createUpdater(() => window.location.reload());

let registration: ServiceWorkerRegistration | undefined;

const checkOnReturn = (): void => {
  const known = registration;
  if (document.visibilityState === 'visible' && navigator.onLine && known) {
    inBackground(() => known.update());
  }
};

export const watchUpdates = (): void => {
  const install = registerSW({
    immediate: true,
    onNeedRefresh: () => updater.offer(install),
    onNeedReload: updater.takeControl,
    onRegisteredSW: (_url, registered) => {
      registration = registered;
    },
  });
  document.addEventListener('visibilitychange', checkOnReturn);
};

export const openUpdateWindow = (): (() => void) => {
  const close = (): void => {
    updater.closeWindow();
    document.removeEventListener('pointerdown', close, { capture: true });
  };
  document.addEventListener('pointerdown', close, { capture: true, passive: true });
  updater.openWindow();
  return close;
};
