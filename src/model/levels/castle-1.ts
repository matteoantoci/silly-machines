import { kingBalloon } from '../endings/king-balloon';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;

export const castle1: Level = {
  id: 'castle-1',
  character: 'king',
  wish: 'trousers',
  ending: kingBalloon,
  menu: ['cheese', 'cushion'],
  gaps: [{ x: 208, base: 240, starts: 'touch', passed: { mover: 'trousers', touches: 'mat' }, alive: [] }],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 258, y: 240 },
    { kind: 'ramp', from: { x: 268, y: 150 }, to: { x: 560, y: 196 } },
    { kind: 'shelf', left: 556, right: 640, y: 196 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'trousers', x: 620, base: 196 },
    { kind: 'tub', id: 'tub', left: 272, right: 392, base: 338 },
    { kind: 'mat', id: 'mat', x: 680, base: 338, width: 84 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 762, y: 294, radius: 40 },
        { x: 758, y: 246, radius: 30 },
      ],
    },
  ],
  links: [],
  watch: ['trousers', 'ball'],
  goal: { mover: 'trousers', target: 'mat' },
  solutions: [['cushion']],
  way: ['ball', 'trousers'],
  lesson: { teaches: 'cushion' },
};
