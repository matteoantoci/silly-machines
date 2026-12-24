import { beforeAll, describe, expect, test } from 'vitest';
import { openingSeconds, openLevel, showWish, tapLevel, tickLevel, type LevelState } from '../../../model/level-state';
import { LEVELS } from '../../../model/levels';
import { startPhysics } from '../../../model/run';
import { GO, PLATE } from '../../../model/stage';
import { gapCentre, menuAt } from '../../../model/touch';
import { actionCue, stillPoseAt, type StillPose } from './idle';
import type { Level } from '../../../model/level';

const FRAMES_PER_SECOND = 60;
const SECONDS = 60;
const LONGEST_SETTLE = 0.3;
const FASTEST = { angle: 0.035, height: 0.045, right: 5, up: 2.6, lids: 0.35 } as const;
const PRESSES = [0.7, 1.65, 3.9, 4.4, 9.8] as const;

beforeAll(startPhysics);

const heightOf = ({ stretch, breath }: StillPose): number => stretch * (1 + breath);

const posesOf = (state: LevelState, from: number, seconds: number): readonly StillPose[] =>
  Array.from({ length: Math.round(seconds * FRAMES_PER_SECOND) + 1 }, (_, i) =>
    stillPoseAt(state, from + i / FRAMES_PER_SECOND)
  );

const paceOf = (poses: readonly StillPose[]): number =>
  Math.max(
    ...poses.flatMap((pose, i) => {
      const before = poses[i - 1] ?? pose;
      return [
        Math.abs(pose.angle - before.angle) / FASTEST.angle,
        Math.abs(heightOf(pose) - heightOf(before)) / FASTEST.height,
        Math.abs(pose.right - before.right) / FASTEST.right,
        Math.abs(pose.up - before.up) / FASTEST.up,
        Math.abs(pose.lids - before.lids) / FASTEST.lids,
      ];
    })
  );

const spread = (values: readonly number[]): number => Math.max(...values) - Math.min(...values);

const isStill = (pose: StillPose): boolean =>
  heightOf(pose) === 1 && [pose.angle, pose.right, pose.up, pose.lids].every((value) => value === 0);

const startsOf = (poses: readonly StillPose[]): readonly number[] =>
  poses.flatMap(({ scene }, i) => (scene !== null && (poses[i - 1]?.scene ?? null) === null ? [i] : []));

describe.each(LEVELS)('the character of $id', (level) => {
  test('does its own action every 5 to 8 seconds while the child builds', () => {
    const starts = startsOf(posesOf(openLevel(level, []), 0, SECONDS)).map((frame) => frame / FRAMES_PER_SECOND);
    const waits = starts.slice(1).map((start, i) => start - starts[i]!);

    expect(waits.length).toBeGreaterThan(5);
    expect(Math.min(...waits)).toBeGreaterThanOrEqual(5);
    expect(Math.max(...waits)).toBeLessThanOrEqual(8);
  });

  test('breathes, leans and blinks between its actions, with no jump', () => {
    const poses = posesOf(openLevel(level, []), 0, SECONDS);
    const between = poses.filter(({ scene }) => scene === null);

    expect(spread(between.map(heightOf))).toBeGreaterThan(0.03);
    expect(spread(between.map(({ angle }) => angle))).toBeGreaterThan(0.04);
    expect(between.filter(({ lids }) => lids === 1).length).toBeGreaterThan(10);
    expect(paceOf(poses)).toBeLessThan(1);
  });

  test('goes from the opening scene to the building with no jump', () => {
    const seconds = openingSeconds(level);
    const opening = showWish(openLevel(level, []), 0);
    const { state: building } = tickLevel(opening, seconds);

    expect(building.phase.kind).toBe('build');
    const end = stillPoseAt(opening, seconds);
    const start = stillPoseAt(building, seconds);
    expect(heightOf(end)).toBeCloseTo(heightOf(start), 3);
    expect(end.angle).toBeCloseTo(start.angle, 3);
    expect(paceOf(posesOf(opening, 0, seconds))).toBeLessThan(1);
  });

  test.each(PRESSES)('comes to rest when the machine starts after %f s', (at) => {
    const building = openLevel(level, level.solutions[0]!);
    const { state: running } = tapLevel(building, GO, at);
    const poses = posesOf(running, at, 3);

    expect(running.phase.kind).toBe('run');
    expect(poses[0]).toEqual({ ...stillPoseAt(building, at), scene: null });
    expect(paceOf(poses)).toBeLessThan(1);
    expect(poses.slice(LONGEST_SETTLE * FRAMES_PER_SECOND).every(isStill)).toBe(true);
  });

  test('stays at rest when the machine runs again after its ending', () => {
    let { state } = tapLevel(openLevel(level, level.solutions[0]!), GO, 1);
    const end = 1 + state.run.seconds + 0.5;
    ({ state } = tickLevel(state, end));
    ({ state } = tapLevel(state, GO, end));
    ({ state } = tickLevel(state, end + 1));

    expect(state.phase.kind).toBe('run');
    expect(posesOf(state, end + 1, 1).every(isStill)).toBe(true);
  });
});

const cuesOf = (level: Level): number => {
  const state = openLevel(level, []);
  return Array.from({ length: SECONDS * FRAMES_PER_SECOND }, (_, i) =>
    actionCue(state, i / FRAMES_PER_SECOND, (i + 1) / FRAMES_PER_SECOND)
  ).filter((cue) => cue !== null).length;
};

const actionsOf = (level: Level): number => startsOf(posesOf(openLevel(level, []), 0, SECONDS)).length;

test('only the rusty knight makes a sound, once with each action', () => {
  const loud = LEVELS.filter((level) => cuesOf(level) > 0);

  expect(new Set(loud.map(({ wish }) => wish))).toEqual(new Set(['oil-can']));
  for (const level of loud) {
    expect(cuesOf(level)).toBe(actionsOf(level));
  }
});

describe.each(LEVELS.filter(({ lesson }) => lesson))('the character of the lesson $id', (level) => {
  test('comes to rest with no jump when a lesson starts its machine by itself', () => {
    const gap = level.gaps[0]!;
    const { top, plates } = menuAt(level, gap);
    const plate = { x: plates[0]!.left + PLATE.size / 2, y: top + PLATE.size / 2 };
    const at = 3.9;
    const poses: StillPose[] = [stillPoseAt(openLevel(level, []), at)];
    let { state } = tapLevel(tapLevel(openLevel(level, []), gapCentre(gap), at).state, plate, at);
    for (let now = at; now < at + 1; now += 1 / FRAMES_PER_SECOND) {
      ({ state } = tickLevel(state, now));
      poses.push(stillPoseAt(state, now));
    }

    expect(state.phase.kind).toBe('run');
    expect(paceOf(poses)).toBeLessThan(1);
    expect(isStill(poses.at(-1)!)).toBe(true);
  });
});
