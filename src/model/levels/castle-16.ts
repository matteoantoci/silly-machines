import { kingBalloon } from '../endings/king-balloon';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 82 }, to: { x: 130, y: 102 } } as const;
const BALL = 11;

export const castle16: Level = {
  id: 'castle-16',
  character: 'king',
  wish: 'trousers',
  ending: kingBalloon,
  menu: ['cushion', 'fan', 'boot'],
  gaps: [
    { x: 176, base: 225, starts: 'power', passed: { mover: 'cart', below: 207 }, alive: ['cart', 'trousers'] },
    { x: 343, base: 289, starts: 'touch', passed: { mover: 'cart', beyond: 523 }, alive: ['cart', 'trousers'] },
    { x: 560, base: 338, starts: 'touch', passed: { mover: 'trousers', touches: 'mat' }, alive: ['cart'] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 126, right: 192, y: 102 },
    { kind: 'button', id: 'button', x: 174, base: 102 },
    { kind: 'shelf', left: 130, right: 222, y: 225 },
    { kind: 'shelf', left: 245, right: 306, y: 187 },
    { kind: 'cart', id: 'cart', x: 275, base: 187 },
    { kind: 'shelf', left: 297, right: 389, y: 289 },
    { kind: 'wall', left: 439, right: 451, top: 225, base: 338 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'shelf', left: 632, right: 662, y: 272 },
    { kind: 'wish', id: 'trousers', x: 654, base: 272 },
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
  links: [{ button: 'button', to: 'gap-0', wire: 'M183 105 C184 142 114 116 114 172 S128 238 158 229' }],
  watch: ['trousers', 'cart', 'ball'],
  goal: { mover: 'trousers', target: 'mat' },
  solutions: [
    ['fan', 'boot', 'cushion'],
    ['fan', 'boot', 'boot'],
  ],
  way: ['ball', { x: 184, y: 176 }, 'cart', 'trousers'],
};
