import { beforeAll, describe, expect, test } from 'vitest';
import { sampleGap, sampleLevel } from '../check/sample-level';
import { castle8 } from '../levels/castle-8';
import { castle11 } from '../levels/castle-11';
import { run, startPhysics, type Run } from './index';
import type { Level, Piece } from '../level';
import type { Part } from '../parts';

beforeAll(startPhysics);

const soundsOf = ({ cues }: Run): readonly string[] => cues.map(({ sound }) => sound);

const seenAt = (played: Run, t: number): string | undefined => {
  const { x, y } = played.watchAt(t);
  return Object.entries(played.positionsAt(t)).find(([, spot]) => spot.x === x && spot.y === y)?.[0];
};

const powered = (part: Part): Run => run(castle11, ['cushion', 'cheese', part]);

const secondsWith = (alive: readonly string[]): number => {
  const level: Level = {
    ...sampleLevel,
    gaps: [sampleGap({ x: 250, passed: { mover: 'ball', below: 200 }, alive }), ...sampleLevel.gaps],
    pieces: [
      ...sampleLevel.pieces,
      { kind: 'ramp', from: { x: 30, y: 50 }, to: { x: 60, y: 60 } },
      { kind: 'ramp', from: { x: 60, y: 60 }, to: { x: 400, y: 72 } },
      { kind: 'ball', id: 'marble', x: 40, y: 40, radius: 9, isHeld: true },
    ],
  };
  return run(level, [null, null]).seconds;
};

describe('the recording of the correct run of Castle 3', () => {
  let won: Run;

  beforeAll(() => {
    won = run(castle11, ['cushion', 'cheese', 'fan']);
  });

  test('gives the times of the castle test for the button, the wire, the fan and the win', () => {
    expect(won.pressedAt.get('button')).toBeCloseTo(4.642, 2);
    expect(won.poweredAt.get('gap-2')).toBeCloseTo(5.142, 2);
    expect([...won.workingSince.keys()]).toEqual(['gap-2']);
    expect(won.workingSince.get('gap-2')).toBeCloseTo(5.142, 2);
    expect(won.wonAt).toBeCloseTo(7.867, 2);
    expect(won.endingAt).toBeCloseTo(8.767, 2);
    expect(won.seconds).toBeCloseTo(13.767, 2);
  });

  test('gives each hit that presses the cushion', () => {
    expect([...won.squashes.keys()]).toEqual(['gap-0']);
    expect(won.squashes.get('gap-0')?.[0]?.at).toBeCloseTo(1.483, 2);
    expect(won.squashes.get('gap-0')?.[0]?.power).toBe(1);
  });

  test('gives the sounds in the order of their times, with the sounds of the ending', () => {
    const times = won.cues.map(({ at }) => at);

    expect(times).toEqual(times.toSorted((a, b) => a - b));
    expect(soundsOf(won).join(' ')).toMatch(
      /^roll boing thud clack clack clack clack .*click.* fan cart .*thud sneeze cheer pop pop pop .*pop pop$/u
    );
  });

  test('gives a position for every mover, also before the start and after the end', () => {
    const start = won.positionsAt(0);

    expect(Object.keys(start).toSorted().join(' ')).toBe(
      'ball cart domino-0 domino-1 domino-2 domino-3 domino-4 domino-5 gap-0 gap-1 gap-2 marble tissues tower'
    );
    expect(start['gap-1']!.x).toBeCloseTo(424, 3);
    expect(start['gap-1']!.y).toBeCloseTo(236, 3);
    expect(won.positionsAt(-1)).toEqual(start);
    expect(won.positionsAt(won.seconds + 1)).toEqual(won.positionsAt(won.seconds));
  });

  test('puts the tissues back on the head after the sneeze', () => {
    const { x, y } = won.positionsAt(won.seconds)['tissues']!;

    expect(x).toBeCloseTo(757, 0);
    expect(y).toBeCloseTo(214, 0);
  });

  test('lets the eyes follow the thing that moves the chain', () => {
    expect([0, 1, 4, 5.6, 7.5].map((t) => seenAt(won, t))).toEqual(['ball', 'ball', 'marble', 'cart', 'tissues']);
  });
});

describe('a part with power', () => {
  test('gives the cheese a hop', () => {
    const { poweredAt, positionsAt } = powered('cheese');
    const at = poweredAt.get('gap-2')!;

    expect(positionsAt(at - 0.1)['gap-2']!.y).toBeCloseTo(338, 0);
    expect(positionsAt(at + 0.2)['gap-2']!.y).toBeLessThan(335);
  });

  test('gives the cushion a pop and a late squeak, and no movement', () => {
    const { poweredAt, positionsAt, cues, seconds } = powered('cushion');
    const at = poweredAt.get('gap-2')!;

    expect(cues.find(({ sound }) => sound === 'pop')?.at).toBeCloseTo(at, 5);
    expect(cues.find(({ sound }) => sound === 'squeak')?.at).toBeCloseTo(at + 0.8, 5);
    expect(positionsAt(seconds)['gap-2']).toEqual(positionsAt(0)['gap-2']);
  });

  test('is also possible for a part that the machine already holds', () => {
    const level: Level = {
      ...sampleLevel,
      gaps: [sampleGap({ x: 250, passed: { mover: 'cart', touches: 'bell' }, alive: ['cart', 'fan'] })],
      pieces: [
        { kind: 'ball', id: 'ball', x: 420, y: 60, radius: 11, isHeld: true },
        { kind: 'button', id: 'button', x: 418, base: 140 },
        { kind: 'part', id: 'fan', part: 'fan', x: 500, base: 338, starts: 'power' },
        { kind: 'cart', id: 'cart', x: 570, base: 338 },
        { kind: 'target', id: 'bell', x: 640, y: 300, width: 20, height: 38 },
      ],
      links: [{ button: 'button', to: 'fan', wire: 'M424 140 L500 338' }],
      goal: { mover: 'cart', target: 'bell' },
    };
    const { workingSince, pressedAt, wonAt } = run(level, [null]);

    expect(workingSince.get('fan')).toBeCloseTo(pressedAt.get('button')! + 0.5, 2);
    expect(wonAt).not.toBeNull();
  });
});

describe('a part that something touches', () => {
  test('does nothing when it is electrical', () => {
    const { workingSince, positionsAt, seconds } = run(castle11, ['fan', null, null]);

    expect([...workingSince.keys()]).toEqual([]);
    expect(positionsAt(seconds)['gap-0']).toEqual(positionsAt(0)['gap-0']);
  });
});

const onTheBoot = (ballX: number, starts: 'touch' | 'power' = 'touch', more: readonly Piece[] = []): Run =>
  run(
    {
      ...sampleLevel,
      menu: ['boot'],
      gaps: [sampleGap({ starts })],
      pieces: [
        { kind: 'ball', id: 'ball', x: ballX, y: 200, radius: 11, isHeld: true },
        { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
        ...more,
      ],
    },
    ['boot']
  );

describe('the boot', () => {
  test.each([392, 430, 450])('kicks a ball that falls on it at %i far to the right', (x) => {
    const { kicksAt, positionsAt } = onTheBoot(x);
    const [at] = kicksAt.get('gap-0')!;

    expect(positionsAt(at! + 0.4)['ball']!.x).toBeGreaterThan(x + 120);
  });

  test('kicks a ball that touches its heel to the left', () => {
    const { kicksAt, positionsAt } = onTheBoot(374);
    const [at] = kicksAt.get('gap-0')!;

    expect(positionsAt(at! + 0.4)['ball']!.x).toBeLessThan(260);
  });

  test('kicks the same thing one time with its own sound, and does not move', () => {
    const wall = [338, 312, 286, 260].map((base): Piece => ({
      kind: 'part',
      id: `wall-${base}`,
      part: 'cushion',
      x: 560,
      base,
      starts: 'touch',
    }));
    const { kicksAt, positionsAt, seconds, cues } = onTheBoot(430, 'touch', wall);

    expect(kicksAt.get('gap-0')).toHaveLength(1);
    expect(cues.filter(({ sound }) => sound === 'kick')).toHaveLength(1);
    expect(positionsAt(seconds)['gap-0']).toEqual(positionsAt(0)['gap-0']);
  });

  test('kicks a thing again when another boot kicked it before', () => {
    const level: Level = {
      ...sampleLevel,
      gaps: [sampleGap({ x: 250, base: 150 })],
      pieces: [
        { kind: 'ball', id: 'ball', x: 262, y: 60, radius: 11, isHeld: true },
        { kind: 'shelf', left: 210, right: 290, y: 150 },
        { kind: 'part', id: 'second', part: 'boot', x: 585, base: 338, starts: 'touch' },
        { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
      ],
    };

    expect([...run(level, ['boot']).kicksAt.keys()]).toEqual(['gap-0', 'second']);
  });

  test('does not kick in a gap that waits for power', () => {
    expect(onTheBoot(430, 'power').kicksAt.size).toBe(0);
  });
});

describe('the tub', () => {
  test('catches a ball that falls in it, and splashes where the ball went in', () => {
    const played = run(
      {
        ...sampleLevel,
        pieces: [
          { kind: 'ball', id: 'ball', x: 300, y: 30, radius: 11, isHeld: true },
          { kind: 'tub', id: 'tub', left: 250, right: 350, base: 338 },
          { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
        ],
      },
      [null]
    );
    const splashes = played.splashes.get('tub')!;

    expect(splashes).toHaveLength(1);
    expect(splashes[0]!.x).toBeCloseTo(300, 0);
    expect(played.positionsAt(played.seconds)['ball']!.x).toBeCloseTo(300, 0);
  });

  test('does not splash when a ball hits its side from outside', () => {
    const { splashes, positionsAt, seconds } = run(
      {
        ...sampleLevel,
        pieces: [
          { kind: 'ramp', from: { x: 200, y: 270 }, to: { x: 300, y: 338 } },
          { kind: 'ball', id: 'ball', x: 215, y: 260, radius: 11, isHeld: true },
          { kind: 'tub', id: 'tub', left: 380, right: 480, base: 338 },
          { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
        ],
      },
      [null]
    );

    expect(positionsAt(seconds)['ball']!.x).toBeLessThan(380);
    expect(splashes.size).toBe(0);
  });

  test('splashes one time, also when the ball hits its side after that', () => {
    const { splashes } = run(castle8, ['cheese', null, null]);

    expect(splashes.get('tub')).toHaveLength(1);
  });
});

describe('the wall', () => {
  test.each<readonly [string, number, (x: number) => boolean]>([
    ['stops a ball that rolls against it', 338, (x) => x < 390],
    ['lets a ball roll through under it', 300, (x) => x > 430],
  ])('%s', (_, base, isRight) => {
    const played = run(
      {
        ...sampleLevel,
        pieces: [
          { kind: 'ramp', from: { x: 200, y: 270 }, to: { x: 300, y: 338 } },
          { kind: 'ball', id: 'ball', x: 215, y: 260, radius: 11, isHeld: true },
          { kind: 'wall', left: 390, right: 420, top: 200, base },
          { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
        ],
      },
      [null]
    );

    expect(played.positionsAt(played.seconds)['ball']!.x).toSatisfy(isRight);
  });
});

const settledPositions = (): readonly ReturnType<Run['positionsAt']>[] => {
  const { endingAt, seconds, positionsAt } = run(castle8, castle8.solutions[0]!);
  return [positionsAt(endingAt!), positionsAt(seconds)];
};

describe('a wish that rests on the ground after the win', () => {
  test('goes upright to its place before the ending starts, and stays there', () => {
    for (const positions of settledPositions()) {
      const { x, y, angle } = positions['oil-can']!;
      expect(x).toBeCloseTo(689.7, 0);
      expect(y).toBeCloseTo(338, 0);
      expect(angle).toBeCloseTo(0, 1);
    }
  });

  test('has no ball beside it in the ending', () => {
    for (const { marble } of settledPositions()) {
      expect(marble!.x).toBeLessThan(656);
    }
  });
});

describe('a failed run', () => {
  test('ends with a whistle, and only a failed run has one', () => {
    const { cues, seconds } = run(castle11, ['cushion', 'fan', null]);

    expect(cues.at(-1)).toEqual({ at: seconds, sound: 'whistle' });
    expect(soundsOf(run(castle11, ['cushion', 'cheese', 'fan']))).not.toContain('whistle');
  });

  test.each([
    [470, 1],
    [500, 0],
  ])('with a ball that rolls to 480 stops after a gap that needs it beyond %i at gap %i', (beyond, stop) => {
    const level: Level = {
      ...sampleLevel,
      gaps: [sampleGap({ x: 250, passed: { mover: 'ball', beyond }, alive: ['ball'] }), sampleGap({ x: 600 })],
      pieces: [
        { kind: 'ramp', from: { x: 300, y: 270 }, to: { x: 400, y: 338 } },
        { kind: 'ball', id: 'ball', x: 315, y: 260, radius: 11, isHeld: true },
        { kind: 'wall', left: 491, right: 500, top: 200, base: 338 },
        { kind: 'target', id: 'bell', x: 700, y: 20, width: 20, height: 20 },
      ],
    };

    expect(run(level, [null, null]).stoppedAt).toBe(stop);
  });

  test('waits only for the movers that can still continue the chain', () => {
    expect(secondsWith(['ball', 'marble'])).toBeGreaterThan(secondsWith(['ball']) + 2);
  });
});

const beforeTheMagnet = (thing: Piece): Run =>
  run(
    {
      ...sampleLevel,
      menu: ['magnet'],
      gaps: [sampleGap({ x: 420, base: 220, starts: 'power', passed: { mover: 'none', beyond: 900 }, alive: [] })],
      pieces: [
        ...sampleLevel.pieces,
        { kind: 'ramp', from: { x: 40, y: 50 }, to: { x: 100, y: 62 } },
        { kind: 'shelf', left: 100, right: 160, y: 62 },
        { kind: 'button', id: 'power', x: 150, base: 62 },
        { kind: 'ball', id: 'starter', x: 50, y: 38, radius: 9, isHeld: true },
        { kind: 'shelf', left: 270, right: 330, y: 220 },
        { kind: 'shelf', left: 406, right: 460, y: 220 },
        thing,
      ],
      links: [{ button: 'power', to: 'gap-0', wire: '' }],
    },
    ['magnet']
  );

const smallBall = (isSteel: boolean): Piece => ({
  kind: 'ball',
  id: 'marble',
  x: 315,
  y: 208,
  radius: 12,
  isHeld: false,
  isSteel,
});

describe('a magnet with power', () => {
  test('pulls a steel ball over a hole, holds it, and lets it fall when the power ends', () => {
    const { workingSince, positionsAt } = beforeTheMagnet(smallBall(true));
    const at = workingSince.get('gap-0')!;

    expect(positionsAt(at + 1)['marble']!.x).toBeCloseTo(392, 0);
    expect(positionsAt(at + 2.3)['marble']!.y).toBeCloseTo(175, 0);
    expect(positionsAt(at + 3.2)['marble']!.y).toBeGreaterThan(300);
  });

  test('pulls the oil can', () => {
    const { workingSince, positionsAt } = beforeTheMagnet({ kind: 'wish', id: 'oil-can', x: 300, base: 220 });

    expect(positionsAt(workingSince.get('gap-0')! + 1)['oil-can']!.x).toBeGreaterThan(375);
  });

  test.each([
    ['a coloured ball', smallBall(false), 'marble'],
    ['the teddy bear', { kind: 'wish', id: 'teddy', x: 300, base: 220 } satisfies Piece, 'teddy'],
  ])('does not move %s', (_, thing, id) => {
    const { workingSince, positionsAt } = beforeTheMagnet(thing);

    expect(workingSince.size).toBe(1);
    expect(positionsAt(workingSince.get('gap-0')! + 1.5)[id]!.x).toBeCloseTo(positionsAt(0)[id]!.x, 0);
  });
});
