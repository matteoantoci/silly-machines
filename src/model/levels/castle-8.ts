import { knightPropeller } from '../endings/knight-propeller';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 142, y: 86 } } as const;
const BALL = 11;
const AFTER_WIND = ['marble', 'oil-can'] as const;

export const castle8: Level = {
  id: 'castle-8',
  character: 'knight',
  wish: 'oil-can',
  ending: knightPropeller,
  menu: ['fan', 'boot'],
  gaps: [
    {
      x: 200,
      base: 240,
      starts: 'touch',
      passed: { mover: 'ball', touches: 'button' },
      alive: [...AFTER_WIND, 'gap-1'],
    },
    { x: 330, base: 165, starts: 'power', passed: { mover: 'oil-can', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 150, right: 250, y: 240 },
    { kind: 'button', id: 'button', x: 264, base: 165 },
    { kind: 'shelf', left: 256, right: 445, y: 165 },
    { kind: 'shelf', left: 450, right: 548, y: 285 },
    { kind: 'part', id: 'fixed-boot', part: 'boot', x: 500, base: 285, starts: 'touch' },
    { kind: 'shelf', left: 636, right: 682, y: 245 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 405, y: 148, radius: 17, isHeld: false },
    { kind: 'wish', id: 'oil-can', x: 662, base: 245 },
    { kind: 'tub', id: 'tub', left: 272, right: 392, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 545, right: 640, base: 338 },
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
  links: [{ button: 'button', to: 'gap-1', wire: 'M273 168 C276 182 300 182 306 166' }],
  watch: ['oil-can', 'marble', 'ball'],
  goal: { mover: 'oil-can', target: 'mat' },
  solutions: [['boot', 'fan']],
  way: ['ball', 'marble', 'oil-can'],
};
