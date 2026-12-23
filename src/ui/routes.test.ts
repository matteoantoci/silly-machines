import { expect, test } from 'vitest';
import { castle3 } from '../model/levels/castle-3';
import { FRESH_PROGRESS } from '../model/progress';
import { createRoutes } from './routes';

const openGame = () => {
  let time = 5000;
  const store = { now: () => FRESH_PROGRESS, change: () => undefined, save: () => undefined };
  const routes = createRoutes(store, () => time);
  return {
    routes,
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
