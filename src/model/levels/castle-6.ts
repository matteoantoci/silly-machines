import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 84 }, to: { x: 150, y: 140 } } as const;
const BALL = 11;

export const castle6: Level = {
  id: 'castle-6',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cheese', 'fan', 'boot'],
  gaps: [
    {
      x: 215,
      base: 140,
      starts: 'touch',
      passed: { mover: 'marble', below: 125 },
      alive: ['marble', 'lamp', 'cart'],
    },
    { x: 428, base: 250, starts: 'touch', passed: { mover: 'marble', beyond: 518 }, alive: ['marble', 'lamp'] },
    { x: 592, base: 290, starts: 'touch', passed: { mover: 'lamp', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 148, right: 256, y: 140 },
    { kind: 'wall', left: 252, right: 270, top: 122, base: 150 },
    { kind: 'shelf', left: 268, right: 380, y: 122 },
    { kind: 'shelf', left: 376, right: 406, y: 114 },
    { kind: 'cart', id: 'cart', x: 302, base: 122 },
    { kind: 'shelf', left: 384, right: 474, y: 250 },
    { kind: 'wall', left: 488, right: 512, top: 96, base: 206 },
    { kind: 'shelf', left: 514, right: 624, y: 290 },
    { kind: 'wall', left: 620, right: 634, top: 270, base: 300 },
    { kind: 'shelf', left: 632, right: 662, y: 270 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 385, y: 97, radius: 17, isHeld: false },
    { kind: 'wish', id: 'lamp', x: 648, base: 270 },
    { kind: 'tub', id: 'tub', left: 424, right: 516, base: 338 },
    { kind: 'mat', id: 'mat', x: 690, base: 338, width: 76 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 762, y: 296, radius: 36 },
        { x: 758, y: 246, radius: 30 },
      ],
    },
  ],
  links: [],
  watch: ['lamp', 'marble', 'cart', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [
    ['fan', 'cheese', 'fan'],
    ['fan', 'fan', 'fan'],
  ],
};
