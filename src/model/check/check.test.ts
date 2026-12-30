import { beforeAll, describe, expect, test } from 'vitest';
import { LEVELS_PER_PLACE } from '../level';
import { startPhysics } from '../run';
import { checkLevel, checkPlaces } from './index';
import { checkLaws } from './laws';
import { sampleGap, sampleLevel, shortEnding } from './sample-level';
import type { Level, Piece } from '../level';

const rulesOf = (level: Level): readonly string[] => [...new Set(checkLevel(level).map(({ rule }) => rule))];

const withPieces = (...pieces: readonly Piece[]): Level => ({
  ...sampleLevel,
  pieces: [...sampleLevel.pieces, ...pieces],
});

const alwaysPassed = sampleGap({ x: 250, passed: { mover: 'ball', below: 0 }, alive: ['ball'] });
const neverPassed = sampleGap({ x: 250, passed: { mover: 'ball', below: 1000 }, alive: ['ball'] });

const twoGaps = (first: Partial<typeof alwaysPassed>): Level => ({
  ...sampleLevel,
  id: 'castle-6',
  gaps: [{ ...alwaysPassed, ...first }, ...sampleLevel.gaps],
  solutions: [
    [null, 'cheese'],
    ['cushion', 'cheese'],
    ['cheese', 'cheese'],
  ],
});

const slowRoll = (bell: { x: number; y: number }): Level => ({
  ...sampleLevel,
  gaps: [sampleGap({ base: 200 })],
  pieces: [
    { kind: 'ramp', from: { x: 30, y: 250 }, to: { x: 60, y: 260 } },
    { kind: 'ramp', from: { x: 60, y: 260 }, to: { x: 800, y: 272 } },
    { kind: 'shelf', left: 755, right: 765, y: 255 },
    { kind: 'ball', id: 'ball', x: 36, y: 240, radius: 11, isHeld: true },
    { kind: 'target', id: 'bell', ...bell, width: 20, height: 30 },
  ],
  solutions: [[null], ['cushion'], ['cheese']],
});

const castleOf = (count: number, solutions: Level['solutions']): readonly Level[] =>
  Array.from({ length: count }, (_, i) => ({ ...sampleLevel, id: `castle-${i + 1}` as const, solutions }));

beforeAll(startPhysics);

describe('the check of one level', () => {
  test('finds no fault in a good level with one gap', () => {
    expect(checkLevel(sampleLevel)).toEqual([]);
  });

  test('finds no fault in a good level with two gaps', () => {
    expect(checkLevel(twoGaps({}))).toEqual([]);
  });

  test('reports a listed solution that does not win', () => {
    expect(rulesOf({ ...sampleLevel, solutions: [['cheese'], ['cushion']] })).toEqual(['solution fails']);
  });

  test('reports a placement that wins and is not listed', () => {
    expect(rulesOf({ ...sampleLevel, solutions: [] })).toEqual(['unlisted win']);
  });

  test('reports a level that no placement wins', () => {
    const wall: Piece = { kind: 'shelf', left: 520, right: 530, y: 320 };
    const higher = [300, 310, 329].map((y): Piece => ({ kind: 'shelf', left: 520, right: 530, y }));

    expect(rulesOf({ ...withPieces(wall, ...higher), solutions: [] })).toEqual(['no solution']);
  });

  test('reports a failed run that stops at no gap', () => {
    const gaps = [sampleGap({ passed: { mover: 'ball', below: 0 }, alive: ['ball'] })];

    expect(rulesOf({ ...sampleLevel, gaps })).toEqual(['stop is no gap']);
  });

  test('reports a stop whose change never leads to a solution', () => {
    expect(rulesOf(twoGaps(neverPassed))).toEqual(['stop leads nowhere']);
  });

  test('reports a correct run that reaches the character too late', () => {
    expect(rulesOf(slowRoll({ x: 740, y: 250 }))).toEqual(['slow win']);
  });

  test('reports a failed run that takes too long', () => {
    expect(rulesOf({ ...slowRoll({ x: 740, y: 50 }), solutions: [] })).toEqual(['no solution', 'slow stop']);
  });

  test('reports a moving body inside another body', () => {
    const wedged: readonly Piece[] = [
      { kind: 'ball', id: 'marble', x: 200, y: 250, radius: 20, isHeld: false },
      { kind: 'shelf', left: 170, right: 230, y: 221 },
      { kind: 'shelf', left: 170, right: 230, y: 260 },
    ];

    expect(rulesOf(withPieces(...wedged))).toEqual(['overlap']);
  });

  test('reports a body that jumps between two frames', () => {
    const toss = { frame: 0, speed: 1000, landing: 0 };
    const ride = { path: [{ x: 0, y: 0 }], lean: { angle: 0, at: 1 }, toss, catchSeconds: 0 };

    expect(rulesOf({ ...sampleLevel, ending: { ...shortEnding, ride } })).toContain('jump');
  });

  test('reports a body with its centre outside the screen', () => {
    const outside: Piece = { kind: 'ball', id: 'marble', x: 870, y: 320, radius: 11, isHeld: false };

    expect(rulesOf(withPieces(outside))).toEqual(['off screen']);
  });

  test.each<readonly [string, Partial<Level>]>([
    ['too many parts', { menu: ['cushion', 'cheese', 'fan'] }],
    ['too few gaps', { id: 'farm-1' }],
    ['too few gaps after the lessons', { id: 'castle-5' }],
    ['a number that no place has', { id: 'castle-13' }],
  ])('reports a level outside the difficulty table: %s', (_, change) => {
    expect(rulesOf({ ...sampleLevel, ...change })).toContain('difficulty');
  });

  test('reports two gaps that are too close to touch', () => {
    expect(rulesOf(twoGaps({ x: 310 }))).toEqual(['touch distance']);
  });

  test('reports a gap that is too close to the green button', () => {
    expect(rulesOf(twoGaps({ x: 150 }))).toEqual(['touch distance']);
  });

  test.each([
    ['left', { x: 70, base: 150 }],
    ['right', { x: 780, base: 150 }],
    ['bottom', { x: 250, base: 370 }],
  ])('reports a gap in the no-touch zone at the %s', (_, place) => {
    expect(rulesOf(twoGaps(place))).toContain('no-touch zone');
  });

  test.each<readonly [string, Partial<Level>]>([
    [
      'the ball',
      {
        gaps: [sampleGap({ x: 250 })],
        pieces: [
          { kind: 'ball', id: 'ball', x: 431, y: 150, radius: 11, isHeld: true },
          { kind: 'shelf', left: 400, right: 430.8, y: 250 },
          { kind: 'target', id: 'bell', x: 560, y: 300, width: 30, height: 38 },
        ],
      },
    ],
    [
      'the part',
      {
        gaps: [sampleGap({ x: 430.3 })],
        pieces: [
          { kind: 'ball', id: 'ball', x: 420, y: -150, radius: 11, isHeld: false },
          { kind: 'target', id: 'bell', x: 560, y: 300, width: 30, height: 38 },
        ],
      },
    ],
  ])('reports a level that ends in another way when %s moves half a point', (_, change) => {
    const level = { ...sampleLevel, ...change };

    expect(rulesOf(level)).toContain('sensitive');
    expect(checkLevel(level, { isSensitive: true }).map(({ rule }) => rule)).not.toContain('sensitive');
  });

  test('reports two runs of one placement that differ', () => {
    let nudge = 0;
    const [ball, bell] = sampleLevel.pieces as readonly [Extract<Piece, { kind: 'ball' }>, Piece];
    const drifting: Piece = {
      ...ball,
      get x() {
        nudge += 0.01;
        return 420 + nudge;
      },
    };

    expect(rulesOf({ ...sampleLevel, pieces: [drifting, bell] })).toEqual(['runs differ']);
  });
});

describe('the laws of the tools', () => {
  const shelf: Piece = { kind: 'shelf', left: 100, right: 200, y: 100 };

  test.each([
    ['a fan with no wire', { kind: 'part', id: 'fixed', part: 'fan', x: 500, base: 338, starts: 'touch' }],
    ['a boot at a wire', { kind: 'part', id: 'fixed', part: 'boot', x: 500, base: 338, starts: 'power' }],
    [
      'a magnet that waits for power without a wire',
      { kind: 'part', id: 'fixed', part: 'magnet', x: 500, base: 338, starts: 'power' },
    ],
  ] satisfies readonly (readonly [string, Piece])[])('refuse %s', (_, piece) => {
    expect(checkLaws(withPieces(shelf, piece)).map(({ rule }) => rule)).toContain('law of the tools');
  });

  test('accept a boot that something touches', () => {
    expect(
      checkLaws(withPieces({ kind: 'part', id: 'fixed', part: 'boot', x: 500, base: 338, starts: 'touch' }))
    ).toEqual([]);
  });

  test('refuse a late level whose menu has only one tool for the wire', () => {
    const wired: Level = {
      ...sampleLevel,
      id: 'castle-20',
      menu: ['cushion', 'fan'],
      gaps: [sampleGap({ starts: 'power' })],
      solutions: [['fan']],
      links: [{ button: 'power', to: 'gap-0', wire: '' }],
    };

    expect(checkLaws(wired).map(({ detail }) => detail)).toEqual(['the wire gives the answer away']);
    expect(checkLaws({ ...wired, menu: ['magnet', 'fan'] })).toEqual([]);
  });
});

describe('the check of the places', () => {
  test('reports a place with all its levels and no level with two solutions', () => {
    expect(checkPlaces(castleOf(LEVELS_PER_PLACE, [['cheese']]))).toEqual([
      { level: 'castle', rule: 'no level with two solutions', detail: '' },
    ]);
  });

  test('accepts a place with all its levels and one level with two solutions', () => {
    expect(
      checkPlaces([
        ...castleOf(LEVELS_PER_PLACE - 1, [['cheese']]),
        { ...sampleLevel, id: 'castle-24', solutions: [['cheese'], ['cushion']] },
      ])
    ).toEqual([]);
  });

  test('accepts a place that is not complete', () => {
    expect(checkPlaces(castleOf(LEVELS_PER_PLACE - 1, [['cheese']]))).toEqual([]);
  });
});
