import { dragonGum } from '../endings/dragon-gum';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_BALL = ['marble', 'marshmallow'] as const;

export const castle17: Level = {
  id: 'castle-17',
  character: 'dragon',
  wish: 'marshmallow',
  ending: dragonGum,
  menu: ['cheese', 'boot', 'fan', 'cushion'],
  gaps: [
    { x: 208, base: 240, starts: 'touch', passed: { mover: 'marble', below: 148 }, alive: AFTER_BALL },
    { x: 488, base: 255, starts: 'touch', passed: { mover: 'marble', beyond: 563 }, alive: AFTER_BALL },
    { x: 599, base: 338, starts: 'touch', passed: { mover: 'marshmallow', touches: 'mat' }, alive: AFTER_BALL },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 258, y: 240 },
    { kind: 'shelf', left: 266, right: 456, y: 148 },
    { kind: 'dominoes', id: 'domino', first: 284, step: 15, count: 10, base: 148 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 442, y: 139, radius: 9, isHeld: false },
    { kind: 'shelf', left: 442, right: 534, y: 255 },
    { kind: 'wall', left: 543, right: 553, top: 179, base: 338 },
    { kind: 'wall', left: 624, right: 636, top: 90, base: 216 },
    { kind: 'wall', left: 646, right: 668, top: 296, base: 338 },
    { kind: 'wish', id: 'marshmallow', x: 658, base: 296 },
    { kind: 'tub', id: 'tub', left: 272, right: 372, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 448, right: 543, base: 338 },
    { kind: 'mat', id: 'mat', x: 695, base: 338, width: 48 },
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
  watch: ['marshmallow', 'marble', 'domino-5', 'ball'],
  goal: { mover: 'marshmallow', target: 'mat' },
  solutions: [
    ['cushion', 'boot', 'fan'],
    ['cushion', 'boot', 'boot'],
  ],
  way: ['ball', 'marble', 'marshmallow'],
};
