import { knightCube } from '../endings/knight-cube';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 141, y: 81 } } as const;
const BALL = 11;
const AFTER_WALL = ['sandwich', 'gap-2'] as const;

export const castle12: Level = {
  id: 'castle-12',
  character: 'clean-knight',
  wish: 'sandwich',
  ending: knightCube,
  menu: ['boot', 'cheese', 'fan'],
  gaps: [
    { x: 174, base: 162, starts: 'touch', passed: { mover: 'marble', below: 172 }, alive: ['marble', ...AFTER_WALL] },
    { x: 387, base: 295, starts: 'touch', passed: { mover: 'marble', touches: 'button' }, alive: AFTER_WALL },
    { x: 545, base: 130, starts: 'power', passed: { mover: 'sandwich', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'wall', left: 225, right: 237, top: 50, base: 124 },
    { kind: 'shelf', left: 124, right: 226, y: 162 },
    { kind: 'shelf', left: 265, right: 336, y: 172 },
    { kind: 'ball', id: 'marble', x: 315, y: 160, radius: 12, isHeld: false },
    { kind: 'shelf', left: 336, right: 433, y: 295 },
    { kind: 'shelf', left: 467, right: 545, y: 238 },
    { kind: 'button', id: 'button', x: 527, base: 238 },
    { kind: 'shelf', left: 500, right: 655, y: 130 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'sandwich', x: 626, base: 130 },
    { kind: 'tub', id: 'tub', left: 216, right: 330, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 437, right: 552, base: 338 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M536 241 C566 210 512 174 545 134' }],
  watch: ['sandwich', 'marble', 'ball'],
  goal: { mover: 'sandwich', target: 'mat' },
  solutions: [['cheese', 'boot', 'fan']],
  way: ['ball', 'marble', 'sandwich'],
};
