import { dragonGum } from '../endings/dragon-gum';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 146, y: 86 } } as const;
const BALL = 11;
const AFTER_WALL = ['marble', 'tower', 'marshmallow'] as const;

export const castle7: Level = {
  id: 'castle-7',
  character: 'dragon',
  wish: 'marshmallow',
  ending: dragonGum,
  menu: ['cheese', 'boot'],
  gaps: [
    { x: 204, base: 184, starts: 'touch', passed: { mover: 'marble', below: 120 }, alive: AFTER_WALL },
    { x: 528, base: 338, starts: 'touch', passed: { mover: 'marshmallow', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 154, right: 254, y: 184 },
    { kind: 'shelf', left: 290, right: 376, y: 104 },
    { kind: 'dominoes', id: 'domino', first: 302, step: 14, count: 4, base: 104 },
    { kind: 'ball', id: 'marble', x: 366, y: 91.5, radius: 12.5, isHeld: false },
    { kind: 'shelf', left: 352, right: 440, y: 262 },
    { kind: 'part', id: 'fixed-cushion', part: 'cushion', x: 399, base: 262, starts: 'touch' },
    { kind: 'wall', left: 440, right: 454, top: 178, base: 338 },
    { kind: 'ramp', from: { x: 438, y: 170 }, to: { x: 500, y: 184 } },
    { kind: 'wall', left: 584, right: 596, top: 196, base: 300 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'tower', id: 'tower', x: 630, base: 338, top: 150, left: -26, right: 14, tilt: 0.15 },
    { kind: 'wish', id: 'marshmallow', x: 626, base: 150 },
    { kind: 'wall', left: 342, right: 353, top: 222, base: 338 },
    { kind: 'tub', id: 'tub', left: 232, right: 338, base: 338 },
    { kind: 'mat', id: 'mat', x: 680, base: 338, width: 62 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 756, y: 292, radius: 46 },
        { x: 752, y: 246, radius: 26 },
      ],
    },
  ],
  links: [],
  watch: ['marshmallow', 'marble', 'domino-3', 'ball'],
  goal: { mover: 'marshmallow', target: 'mat' },
  solutions: [['boot', 'cheese']],
  way: ['ball', 'marble', { x: 622, y: 324 }, 'marshmallow'],
};
