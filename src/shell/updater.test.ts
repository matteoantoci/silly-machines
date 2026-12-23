import { expect, test, vi } from 'vitest';
import { createUpdater } from './updater';

const start = () => {
  const reload = vi.fn<() => void>();
  const install = vi.fn<() => Promise<void>>(() => Promise.resolve());
  return { reload, install, updater: createUpdater(reload) };
};

test('an update that the page asked for applies also after a touch', () => {
  const { reload, install, updater } = start();
  updater.openWindow();
  updater.offer(install);
  expect(install).toHaveBeenCalledTimes(1);
  updater.closeWindow();
  expect(reload).not.toHaveBeenCalled();
  updater.takeControl();

  expect(reload).toHaveBeenCalledTimes(1);
});

test('an update waits outside the workshop, and the next workshop installs it', () => {
  const { reload, install, updater } = start();
  updater.offer(install);
  updater.openWindow();
  updater.closeWindow();
  updater.offer(install);

  expect(install).toHaveBeenCalledTimes(1);
  expect(reload).not.toHaveBeenCalled();
});

test('an update that this page did not ask for waits for the workshop', () => {
  const { reload, updater } = start();
  updater.takeControl();
  expect(reload).not.toHaveBeenCalled();
  updater.openWindow();

  expect(reload).toHaveBeenCalledTimes(1);
});
