import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 360, y: 130 } } as const;
const BALL = 11;

export const castle2: Level = {
  id: 'castle-2',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cushion', 'boot'],
  gaps: [{ x: 445, base: 280, starts: 'touch', passed: { mover: 'lamp', touches: 'mat' }, alive: [] }],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 395, right: 495, y: 280 },
    { kind: 'shelf', left: 600, right: 652, y: 230 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'lamp', x: 634, base: 230 },
    { kind: 'tub', id: 'tub', left: 495, right: 600, base: 338 },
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
  watch: ['lamp', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [['boot']],
  way: ['ball', 'lamp'],
  lesson: { teaches: 'boot' },
};
