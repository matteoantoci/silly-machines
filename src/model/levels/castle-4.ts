import { knightPropeller } from '../endings/knight-propeller';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;

export const castle4: Level = {
  id: 'castle-4',
  character: 'knight',
  wish: 'oil-can',
  ending: knightPropeller,
  menu: ['cushion', 'cheese'],
  gaps: [{ x: 176, base: 180, starts: 'touch', passed: { mover: 'oil-can', touches: 'mat' }, alive: [] }],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 126, right: 262, y: 180 },
    { kind: 'wall', left: 236, right: 262, top: 76, base: 152 },
    { kind: 'ramp', from: { x: 306, y: 210 }, to: { x: 600, y: 256 } },
    { kind: 'shelf', left: 596, right: 660, y: 256 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'oil-can', x: 640, base: 256 },
    { kind: 'tub', id: 'tub', left: 250, right: 352, base: 338 },
    { kind: 'mat', id: 'mat', x: 690, base: 338, width: 70 },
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
  watch: ['oil-can', 'ball'],
  goal: { mover: 'oil-can', target: 'mat' },
  solutions: [['cheese']],
  way: ['ball', 'oil-can'],
  lesson: { teaches: 'cheese' },
};
