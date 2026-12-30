import { knightPropeller } from '../endings/knight-propeller';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_TOWER = ['marble', 'oil-can'] as const;

export const castle14: Level = {
  id: 'castle-14',
  character: 'knight',
  wish: 'oil-can',
  ending: knightPropeller,
  menu: ['cheese', 'cushion', 'fan'],
  gaps: [
    {
      x: 200,
      base: 240,
      starts: 'touch',
      passed: { mover: 'marble', below: 120 },
      alive: ['tower', ...AFTER_TOWER],
    },
    { x: 374, base: 232, starts: 'touch', passed: { mover: 'marble', beyond: 456 }, alive: AFTER_TOWER },
    { x: 508, base: 338, starts: 'touch', passed: { mover: 'oil-can', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 150, right: 264, y: 240 },
    { kind: 'wall', left: 248, right: 264, top: 164, base: 240 },
    { kind: 'shelf', left: 334, right: 362, y: 100 },
    { kind: 'shelf', left: 328, right: 413, y: 232 },
    { kind: 'tub', id: 'tub', left: 368, right: 462, base: 338 },
    { kind: 'wall', left: 452, right: 462, top: 130, base: 212 },
    { kind: 'shelf', left: 640, right: 672, y: 262 },
    { kind: 'tower', id: 'tower', x: 296, base: 338, top: 80, left: -50, right: 26, tilt: 0.15 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 342, y: 84, radius: 16, isHeld: false },
    { kind: 'wish', id: 'oil-can', x: 656, base: 262 },
    { kind: 'mat', id: 'mat', x: 694, base: 338, width: 60 },
    {
      kind: 'character',
      x: 764,
      base: 338,
      discs: [
        { x: 764, y: 296, radius: 34 },
        { x: 762, y: 246, radius: 30 },
      ],
    },
  ],
  links: [],
  watch: ['oil-can', 'marble', 'tower', 'ball'],
  goal: { mover: 'oil-can', target: 'mat' },
  solutions: [['cushion', 'cheese', 'cushion']],
  way: ['ball', 'marble', 'oil-can'],
};
