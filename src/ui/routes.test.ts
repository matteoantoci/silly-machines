import { expect, test } from 'vitest';
import { castle3 } from '../model/levels/castle-3';
import { FRESH_PROGRESS, type Progress } from '../model/progress';
import { createRoutes } from './routes';

const openGame = () => {
  let time = 5000;
  let progress: Progress = FRESH_PROGRESS;
  const store = {
    now: () => progress,
    change: (next: Progress) => {
      progress = next;
      return true;
    },
    save: () => undefined,
  };
  const routes = createRoutes(store, () => time);
  return {
    routes,
    progress: store.now,
    at: (next: number) => {
      time = next;
    },
  };
};

test('the workshop takes the first touch at once', () => {
  const { routes } = openGame();
  expect(routes.takesTouch(5000)).toBe(true);
});

test('each change of the screen ignores a second tap', () => {
  const { routes, at } = openGame();
  const changes = [
    () => routes.openPlace('castle'),
    () => routes.openLevel('castle', castle3),
    () => routes.openPlace('castle'),
    () => routes.openWorkshop(),
  ];
  changes.forEach((change, i) => {
    const time = 10_000 * (i + 1);
    at(time);
    change();
    expect(routes.takesTouch(time + 250)).toBe(false);
    expect(routes.takesTouch(time + 450)).toBe(true);
  });
});

test('the end of a new-part scene keeps the part and ignores a second tap', () => {
  const { routes, at, progress } = openGame();
  routes.openLevel('castle', castle3);
  at(9000);
  routes.seePart('fan');
  expect(progress().seenParts).toEqual(['fan']);
  expect(routes.takesTouch(9250)).toBe(false);
  expect(routes.takesTouch(9450)).toBe(true);
});
