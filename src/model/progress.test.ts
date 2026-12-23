import { describe, expect, test } from 'vitest';
import { sampleGap, sampleLevel } from './check/sample-level';
import { LEVELS as GAME } from './levels';
import {
  finishLevel,
  FRESH_PROGRESS,
  newParts,
  placeParts,
  readProgress,
  seePart,
  storedProgress,
  type Progress,
} from './progress';
import type { Level } from './level';

const LEVELS: readonly Level[] = [
  sampleLevel,
  { ...sampleLevel, id: 'castle-2', gaps: [sampleGap({}), sampleGap({ x: 600 })] },
];

const PLAYED: Progress = {
  finished: ['castle-1'],
  placements: { 'castle-1': ['cheese'], 'castle-2': [null, 'cushion'] },
  seenParts: ['cheese', 'fan'],
};

const readAgain = (stored: unknown): Progress | null => readProgress(JSON.parse(JSON.stringify(stored)), LEVELS);

describe('the progress', () => {
  test('keeps a finished level once', () => {
    const once = finishLevel(FRESH_PROGRESS, 'castle-1');

    expect(once.finished).toEqual(['castle-1']);
    expect(finishLevel(once, 'castle-1').finished).toEqual(['castle-1']);
  });

  test('keeps the parts of each level apart', () => {
    const first = placeParts(FRESH_PROGRESS, 'castle-1', ['cheese']);
    const both = placeParts(first, 'castle-2', ['fan', null]);

    expect(both.placements).toEqual({ 'castle-1': ['cheese'], 'castle-2': ['fan', null] });
    expect(placeParts(both, 'castle-1', ['cushion']).placements['castle-1']).toEqual(['cushion']);
  });
});

describe('a new part', () => {
  test('is a part of the menu that she did not see yet', () => {
    const seen = seePart(FRESH_PROGRESS, 'cheese');

    expect(newParts(sampleLevel, FRESH_PROGRESS)).toEqual(['cushion', 'cheese']);
    expect(newParts(sampleLevel, seen)).toEqual(['cushion']);
    expect(newParts(sampleLevel, seePart(seen, 'cushion'))).toEqual([]);
  });

  test('is seen once, and stays seen after a reload', () => {
    const twice = seePart(seePart(FRESH_PROGRESS, 'fan'), 'fan');

    expect(twice.seenParts).toEqual(['fan']);
    expect(readAgain(storedProgress(twice))?.seenParts).toEqual(['fan']);
  });

  test('comes in the first four levels of the Castle', () => {
    let progress = FRESH_PROGRESS;
    const shown = GAME.slice(0, 4).map((level) => {
      const parts = newParts(level, progress);
      progress = parts.reduce(seePart, progress);
      return parts.toSorted();
    });

    expect(shown).toEqual([['cheese', 'cushion'], ['boot'], ['fan'], []]);
  });
});

describe('the stored progress', () => {
  test('gives back the finished levels, the parts and the seen parts', () => {
    expect(readAgain(storedProgress(PLAYED))).toEqual(PLAYED);
  });

  test.each([
    ['nothing', null],
    ['a text', 'progress'],
    ['a list', []],
    ['no version', PLAYED],
    ['an unknown version', { ...PLAYED, version: 99 }],
    ['finished levels that are no list', { ...storedProgress(PLAYED), finished: 'castle-1' }],
    ['no parts', { ...storedProgress(PLAYED), placements: null }],
    ['seen parts that are no list', { ...storedProgress(PLAYED), seenParts: 3 }],
  ])('is refused when it is %s', (_, stored) => {
    expect(readAgain(stored)).toBeNull();
  });

  test('loses a level or a part that this version does not know, and keeps the rest', () => {
    const stored = {
      ...storedProgress(PLAYED),
      finished: ['castle-1', 'moon-7', 4],
      placements: { 'castle-1': ['rocket'], 'castle-2': ['cheese', 'rocket'], 'moon-7': ['cheese'] },
      seenParts: ['fan', 'rocket', 'toString'],
    };

    expect(readAgain(stored)).toEqual({
      finished: ['castle-1'],
      placements: { 'castle-1': [null], 'castle-2': ['cheese', null] },
      seenParts: ['fan'],
    });
  });

  test('fits the parts to a level that changed', () => {
    const stored = { ...storedProgress(PLAYED), placements: { 'castle-1': ['fan', 'cheese'], 'castle-2': ['cheese'] } };

    expect(readAgain(stored)?.placements).toEqual({ 'castle-1': [null], 'castle-2': ['cheese', null] });
  });
});
