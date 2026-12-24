import { knightCube } from '../endings/knight-cube';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 150, y: 84 } } as const;
const BALL = 11;
const AFTER_WALL = ['sandwich', 'gap-2'] as const;

export const castle12: Level = {
  id: 'castle-12',
  character: 'clean-knight',
  wish: 'sandwich',
  ending: knightCube,
  menu: ['cushion', 'boot', 'fan'],
  gaps: [
    { x: 196, base: 162, starts: 'touch', passed: { mover: 'marble', below: 162 }, alive: ['marble', ...AFTER_WALL] },
    { x: 402, base: 290, starts: 'touch', passed: { mover: 'marble', touches: 'button' }, alive: AFTER_WALL },
    { x: 545, base: 130, starts: 'power', passed: { mover: 'sandwich', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'wall', left: 274, right: 286, top: 44, base: 98 },
    { kind: 'wall', left: 274, right: 286, top: 136, base: 162 },
    { kind: 'shelf', left: 146, right: 342, y: 162 },
    { kind: 'ball', id: 'marble', x: 306, y: 145, radius: 17, isHeld: false },
    { kind: 'shelf', left: 352, right: 448, y: 290 },
    { kind: 'shelf', left: 449, right: 524, y: 226 },
    { kind: 'button', id: 'button', x: 506, base: 226 },
    { kind: 'shelf', left: 500, right: 655, y: 130 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'sandwich', x: 626, base: 130 },
    { kind: 'tub', id: 'tub', left: 250, right: 349, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 450, right: 566, base: 338 },
    { kind: 'mat', id: 'mat', x: 684, base: 338, width: 66 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 764, y: 296, radius: 34 },
        { x: 762, y: 246, radius: 30 },
      ],
    },
  ],
  links: [{ button: 'button', to: 'gap-2', wire: 'M515 229 C540 200 500 160 545 134' }],
  watch: ['sandwich', 'marble', 'ball'],
  goal: { mover: 'sandwich', target: 'mat' },
  solutions: [
    ['fan', 'cushion', 'fan'],
    ['fan', 'boot', 'fan'],
  ],
  way: ['ball', 'marble', 'sandwich'],
};
