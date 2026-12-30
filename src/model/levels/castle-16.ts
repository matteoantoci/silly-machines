import { kingBalloon } from '../endings/king-balloon';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 48, y: 140 }, to: { x: 119, y: 149 } } as const;
const BALL = 11;

export const castle16: Level = {
  id: 'castle-16',
  character: 'king',
  wish: 'trousers',
  ending: kingBalloon,
  menu: ['cushion', 'fan', 'boot'],
  gaps: [
    { x: 161, base: 225, starts: 'touch', passed: { mover: 'cart', below: 207 }, alive: ['cart', 'trousers'] },
    { x: 328, base: 289, starts: 'touch', passed: { mover: 'cart', beyond: 508 }, alive: ['cart', 'trousers'] },
    { x: 556, base: 338, starts: 'touch', passed: { mover: 'trousers', touches: 'mat' }, alive: ['cart'] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 115, right: 207, y: 225 },
    { kind: 'shelf', left: 230, right: 291, y: 187 },
    { kind: 'cart', id: 'cart', x: 260, base: 187 },
    { kind: 'shelf', left: 282, right: 374, y: 289 },
    { kind: 'wall', left: 426, right: 438, top: 226, base: 338 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'shelf', left: 632, right: 662, y: 264 },
    { kind: 'wish', id: 'trousers', x: 654, base: 264 },
    { kind: 'mat', id: 'mat', x: 692, base: 338, width: 66 },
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
  watch: ['trousers', 'cart', 'ball'],
  goal: { mover: 'trousers', target: 'mat' },
  solutions: [
    ['fan', 'boot', 'cushion'],
    ['fan', 'boot', 'boot'],
  ],
  way: ['ball', 'cart', 'trousers'],
};
