import { describe, expect, test } from 'vitest';
import { castle3 } from '../model/levels/castle-3';
import { FRESH_PROGRESS, type Progress } from '../model/progress';
import { createRoutes } from './routes';
import { at, H, launch, MIN } from './session/fake-phone';
import type { SessionState } from '../model/session';

const MORNING = at(0, 10);
const today = { start: at(0, 5), usedMs: 0 };
const NEARLY_USED: SessionState = { kind: 'awake', today: { ...today, usedMs: 44 * MIN }, byParent: false };
const ASLEEP: SessionState = { kind: 'asleep', until: at(0, 11), today };

const openGame = (state?: SessionState) => {
  let time = 5000;
  let progress: Progress = FRESH_PROGRESS;
  const phone = launch(MORNING, state);
  const store = {
    now: () => progress,
    change: (next: Progress) => {
      progress = next;
      return true;
    },
    save: () => undefined,
  };
  return {
    ...phone,
    progress: store,
    routes: createRoutes(store, phone.session, () => time),
    at: (next: number) => {
      time = next;
    },
  };
};

const openLastLevel = () => {
  const game = openGame(NEARLY_USED);
  game.routes.openPlace('castle');
  game.routes.openLevel('castle', castle3);
  return game;
};

const usedToday = (state: SessionState): number => state.today.usedMs;

test('the workshop takes the first touch at once', () => {
  const { routes } = openGame();
  expect(routes.takesTouch()).toBe(true);
});

test('each change of the screen ignores a second tap', () => {
  const { routes, at: moveTo } = openGame();
  const changes = [
    () => routes.openPlace('castle'),
    () => routes.openLevel('castle', castle3),
    () => routes.leaveLevel('castle'),
    () => routes.openWorkshop(),
  ];
  changes.forEach((change, i) => {
    const time = 10_000 * (i + 1);
    moveTo(time);
    change();
    moveTo(time + 250);
    expect(routes.takesTouch()).toBe(false);
    moveTo(time + 450);
    expect(routes.takesTouch()).toBe(true);
  });
});

test('the end of a new-part scene keeps the part and ignores a second tap', () => {
  const { routes, at: moveTo, progress } = openGame();
  routes.openPlace('castle');
  routes.openLevel('castle', castle3);
  moveTo(9000);
  routes.seePart('fan');
  expect(progress.now().seenParts).toEqual(['fan']);
  moveTo(9250);
  expect(routes.takesTouch()).toBe(false);
  moveTo(9450);
  expect(routes.takesTouch()).toBe(true);
});

describe('the place after a level', () => {
  test('knows the level that she won for the first time, once', () => {
    const { routes } = openGame();
    routes.openPlace('castle');
    expect(routes.screen()).toMatchObject({ won: null, newFinished: null, lastPlayed: null });
    routes.openLevel('castle', castle3);
    routes.finish(castle3);
    routes.finish(castle3);
    routes.leaveLevel('castle');
    expect(routes.screen()).toMatchObject({ won: 'castle-3', newFinished: 'castle-3', lastPlayed: 'castle-3' });
    routes.openWorkshop();
    routes.openPlace('castle');
    expect(routes.screen()).toMatchObject({ won: null, newFinished: null, lastPlayed: 'castle-3' });
  });

  test('knows a level that she won again, and it is not new', () => {
    const { routes, progress } = openGame();
    progress.change({ ...FRESH_PROGRESS, finished: ['castle-3'] });
    routes.openPlace('castle');
    routes.openLevel('castle', castle3);
    routes.finish(castle3);
    routes.leaveLevel('castle');

    expect(routes.screen()).toMatchObject({ won: 'castle-3', newFinished: null });
  });

  test('knows no win after a level that she left', () => {
    const { routes } = openGame();
    routes.openPlace('castle');
    routes.openLevel('castle', castle3);
    routes.leaveLevel('castle');

    expect(routes.screen()).toMatchObject({ won: null, newFinished: null, lastPlayed: 'castle-3' });
  });
});

describe('the play time', () => {
  test('counts on the place screen and in a level, and not in the workshop or the parent area', () => {
    const { routes, session, page } = openGame();
    page.advance(MIN);
    expect(usedToday(session.state())).toBe(0);
    routes.openPlace('castle');
    page.advance(MIN);
    expect(usedToday(session.state())).toBe(MIN);
    routes.openLevel('castle', castle3);
    page.advance(MIN);
    expect(usedToday(session.state())).toBe(2 * MIN);
    routes.leaveLevel('castle');
    routes.openWorkshop();
    page.advance(MIN);
    routes.openParentArea();
    page.advance(MIN);
    expect(usedToday(session.state())).toBe(2 * MIN);
  });

  test('does not count a level that the parent opened, which is never the last level', () => {
    const { routes, session, page } = openGame(NEARLY_USED);
    routes.openParentArea();
    routes.openAnyLevel('castle', castle3);
    expect(routes.screen()).toMatchObject({ name: 'level', isLast: false });
    page.advance(20 * MIN);

    expect(session.state()).toEqual(NEARLY_USED);
    expect(routes.screen().name).toBe('level');
    routes.closeAnyLevel();
    routes.closeParentArea();
    expect(routes.scene()).toBeNull();
  });

  test('moves the sun each time the place opens, and only then', () => {
    const { routes, page } = openGame();
    routes.openPlace('castle');
    expect(routes.screen()).toMatchObject({ sun: { stage: 'day', step: null } });
    routes.openLevel('castle', castle3);
    page.advance(6 * MIN);
    routes.leaveLevel('castle');
    expect(routes.screen()).toMatchObject({ sun: { stage: 'afternoon', step: { from: 'day', to: 'afternoon' } } });
    routes.openWorkshop();
    routes.openPlace('castle');
    expect(routes.screen()).toMatchObject({ sun: { stage: 'afternoon', step: null } });
  });

  test('goes on after a visit to the parent area in a session', () => {
    const { routes, session, page } = openGame();
    routes.openPlace('castle');
    page.advance(MIN);
    routes.openWorkshop();
    routes.openParentArea();
    page.advance(2 * H);
    routes.closeParentArea();

    expect(session.state()).toMatchObject({ kind: 'open', usedMs: MIN });
    expect(routes.scene()).toBeNull();
  });
});

describe('the last level', () => {
  test('is also a finished level that she opens again', () => {
    const { routes, progress } = openGame(NEARLY_USED);
    progress.change({ ...FRESH_PROGRESS, finished: ['castle-3'] });
    routes.openPlace('castle');
    routes.openLevel('castle', castle3);

    expect(routes.screen()).toMatchObject({ name: 'level', isLast: true });
  });

  test('ends with the goodbye when she leaves it, and she cannot start a second one', () => {
    const { routes, session } = openLastLevel();
    routes.leaveLevel('castle');
    expect(routes.scene()).toBe('goodbye');
    expect(routes.screen().name).toBe('workshop');
    expect(session.state()).toMatchObject({ kind: 'asleep' });

    routes.endScene();
    routes.openPlace('castle');
    routes.openLevel('castle', castle3);
    expect(routes.screen().name).toBe('workshop');
    expect(session.state()).toMatchObject({ kind: 'asleep' });
  });

  test('ends by itself after the first run past the level allowance, and never in a run', () => {
    const { routes, page } = openLastLevel();
    page.advance(4 * MIN);
    routes.changePhase('run');
    routes.changePhase('build');
    page.advance(MIN + 30_000);
    routes.press();
    routes.changePhase('run');
    page.advance(3 * MIN);
    expect(routes.screen().name).toBe('level');
    routes.changePhase('reset');
    expect(routes.screen().name).toBe('level');
    routes.changePhase('build');

    expect(routes.scene()).toBe('goodbye');
    expect(routes.screen().name).toBe('workshop');
  });

  test('ends by itself 60 s after the last press past the level allowance', () => {
    const { routes, page } = openLastLevel();
    page.advance(5 * MIN + 40_000);
    routes.press();
    page.advance(MIN - 1);
    expect(routes.scene()).toBeNull();
    page.advance(1);

    expect(routes.scene()).toBe('goodbye');
  });
});

const openEarlyLevel = () => {
  const game = openGame();
  game.routes.openPlace('castle');
  game.page.advance(9 * MIN);
  game.routes.openLevel('castle', castle3);
  expect(game.routes.screen()).toMatchObject({ isLast: false });
  return game;
};

describe('a level with no end that is not the last one', () => {
  test('gives the goodbye after the first run past the limit and the level allowance, and never in a run', () => {
    const { routes, session, page } = openEarlyLevel();
    page.advance(10 * MIN);
    routes.press();
    routes.changePhase('run');
    page.advance(4 * MIN);
    expect(routes.screen().name).toBe('level');
    routes.changePhase('ended');

    expect(routes.scene()).toBe('goodbye');
    expect(routes.screen().name).toBe('workshop');
    expect(session.state().kind).toBe('asleep');
  });

  test('gives the goodbye when she presses nothing past the limit and the level allowance', () => {
    const { routes, page } = openEarlyLevel();
    page.advance(12 * MIN - 1);
    expect(routes.scene()).toBeNull();
    page.advance(1);

    expect(routes.scene()).toBe('goodbye');
  });

  test('has no goodbye after she left it in time', () => {
    const { routes, page } = openEarlyLevel();
    page.advance(10 * MIN);
    routes.leaveLevel('castle');
    page.advance(20 * MIN);

    expect(routes.scene()).toBeNull();
    expect(routes.screen()).toMatchObject({ name: 'place', sun: { stage: 'sunset' } });
  });
});

describe('the night', () => {
  test('stays after the parent area and after "Open any level"', () => {
    const { routes, session } = openGame(ASLEEP);
    routes.openParentArea();
    routes.openAnyLevel('castle', castle3);
    expect(routes.screen().name).toBe('level');
    routes.closeAnyLevel();
    routes.closeParentArea();

    expect(routes.screen().name).toBe('workshop');
    expect(routes.scene()).toBeNull();
    expect(session.state()).toEqual(ASLEEP);
  });

  test('ends with one wake-up scene after "Open a new session now" and Done', () => {
    const { routes, session } = openGame(ASLEEP);
    routes.openParentArea();
    expect(routes.openSessionNow()).toMatchObject({ kind: 'awake' });
    expect(routes.scene()).toBeNull();
    routes.closeParentArea();
    expect(routes.scene()).toBe('wake-up');
    expect(session.state()).toMatchObject({ kind: 'awake', byParent: true });

    routes.endScene();
    routes.openParentArea();
    routes.closeParentArea();
    expect(routes.scene()).toBeNull();
  });

  test('takes her tap only after the rest time', () => {
    const { routes, page } = openGame(ASLEEP);
    routes.wake();
    expect(routes.scene()).toBeNull();
    page.advance(H);
    routes.wake();
    expect(routes.scene()).toBe('wake-up');
  });

  test('shows after a phone that slept in a level longer than the rest time', () => {
    const { routes, session, page } = openGame();
    routes.openPlace('castle');
    routes.openLevel('castle', castle3);
    page.advance(MIN);
    session.hide();
    page.advance(2 * H);
    session.show();

    expect(routes.screen().name).toBe('workshop');
    expect(session.isReadyToWake()).toBe(true);
    expect(routes.scene()).toBeNull();
  });
});
