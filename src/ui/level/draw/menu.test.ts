import { beforeAll, describe, expect, test } from 'vitest';
import { hintNow, openLevel, tapLevel, tickLevel, type LevelState } from '../../../model/level-state';
import { LEVELS } from '../../../model/levels';
import { run, startPhysics } from '../../../model/run';
import { GO, PLATE, STAGE } from '../../../model/stage';
import { gapCentre, isTouch, menuAt, partUnder } from '../../../model/touch';
import { drawMenu } from './menu';
import type { Level, Placement } from '../../../model/level';
import type { Brush } from './brush';

const MOMENTS = [0, 0.1, 0.4, 0.9, 1.7, 9, 30] as const;
const FAILED_RUNS = 4;

interface Ready {
  readonly state: LevelState;
  readonly now: number;
}

beforeAll(startPhysics);

const recordingBrush = (): { brush: Brush; drawn: string[] } => {
  const drawn: string[] = [];
  const settings = new Map<string | symbol, unknown>([['globalAlpha', 1]]);
  const context = new Proxy(
    {},
    {
      get: (_, name) =>
        settings.get(name) ??
        ((...details: readonly unknown[]) => {
          drawn.push(`${String(name)} ${JSON.stringify(details)}`);
          return { addColorStop: (...stop: readonly unknown[]) => drawn.push(`stop ${JSON.stringify(stop)}`) };
        }),
      set: (_, name, value: unknown) => {
        drawn.push(`${String(name)} = ${JSON.stringify(value)}`);
        settings.set(name, value);
        return true;
      },
    }
  );
  const sprites = { sprite: (name: string, height: number) => ({ name, height }) };
  return { brush: { c: context, sprites } as unknown as Brush, drawn };
};

const menuPictures = (state: LevelState): readonly string[] => {
  const { brush, drawn } = recordingBrush();
  const openedAt = state.menu?.openedAt ?? 0;
  for (const wait of MOMENTS) {
    const now = openedAt + wait;
    drawMenu(brush, { state, hint: hintNow(state, now), now });
  }
  return drawn;
};

const runOnce = (ready: Ready): Ready => {
  let { state, now } = ready;
  ({ state } = tapLevel(state, GO, now));
  const end = now + state.run.seconds + 1.1;
  for (; now <= end; now += 1 / 60) {
    ({ state } = tickLevel(state, now));
  }
  return { state, now };
};

const failOften = (level: Level, placement: Placement): Ready =>
  Array.from({ length: FAILED_RUNS }).reduce<Ready>(runOnce, { state: openLevel(level, placement), now: 0 });

const openMenu = (state: LevelState, gap: number, now: number): LevelState =>
  tapLevel(state, gapCentre(state.level.gaps[gap]!), now).state;

const otherSolutions = ({ menu, gaps }: Level): readonly (readonly Placement[])[] => [
  [],
  ...menu.map((part) => [gaps.map(() => part)]),
];

describe.each(LEVELS)('the menu of $id', (level) => {
  const failing = level.gaps.map((_, i) => (i === 0 ? null : level.menu[0]!));

  test.each(level.gaps.map((_, gap) => gap))('at gap %i looks the same for every solution of the level', (gap) => {
    const { state, now } = failOften(level, failing);
    const pictures = menuPictures(openMenu(state, gap, now));

    expect(state.phase.kind).toBe('build');
    expect(pictures.length).toBeGreaterThan(100);
    for (const solutions of otherSolutions(level)) {
      const other = failOften({ ...level, solutions }, failing);
      expect(menuPictures(openMenu(other.state, gap, other.now))).toEqual(pictures);
    }
  });

  test('looks the same whether the machine wins or stops', () => {
    const open = openMenu(openLevel(level, failing), 0, 0);

    expect(menuPictures({ ...open, run: run(level, level.solutions[0]!) })).toEqual(menuPictures(open));
  });

  test.each(level.gaps)('fits on the screen at a gap at $x, with every plate outside the no-touch zones', (gap) => {
    const menu = menuAt(level, gap);
    const { size } = PLATE;
    for (const { part, left } of menu.plates) {
      const corners = [left, left + size].flatMap((x) => [menu.top, menu.top + size].map((y) => ({ x, y })));

      expect(menu.top).toBeGreaterThanOrEqual(0);
      expect(left + size).toBeLessThanOrEqual(STAGE.width);
      expect(corners.filter((corner) => !isTouch(corner))).toEqual([]);
      expect(partUnder(menu, { x: left + size / 2, y: menu.top + size / 2 })).toBe(part);
    }
  });

  test('has the parts in the order of the level at every gap', () => {
    for (const gap of level.gaps) {
      expect(menuAt(level, gap).plates.map(({ part }) => part)).toEqual(level.menu);
    }
  });
});
