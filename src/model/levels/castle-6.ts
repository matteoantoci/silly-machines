import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;

export const castle6: Level = {
  id: 'castle-6',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cushion', 'boot'],
  gaps: [
    {
      x: 208,
      base: 240,
      starts: 'touch',
      passed: { mover: 'marble', below: 148 },
      alive: ['marble', 'lamp'],
    },
    { x: 440, base: 270, starts: 'touch', passed: { mover: 'lamp', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 258, y: 240 },
    { kind: 'shelf', left: 266, right: 396, y: 148 },
    { kind: 'shelf', left: 390, right: 490, y: 270 },
    { kind: 'shelf', left: 600, right: 652, y: 230 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 382, y: 139, radius: 9, isHeld: false },
    { kind: 'dominoes', id: 'domino', first: 284, step: 15, count: 6, base: 148 },
    { kind: 'wish', id: 'lamp', x: 634, base: 230 },
    { kind: 'tub', id: 'tub', left: 272, right: 372, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 490, right: 600, base: 338 },
    { kind: 'mat', id: 'mat', x: 688, base: 338, width: 84 },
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
  watch: ['lamp', 'marble', 'domino-5', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [['cushion', 'boot']],
  way: ['ball', 'marble', 'lamp'],
};
