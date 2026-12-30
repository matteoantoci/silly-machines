import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 146, y: 86 } } as const;
const BALL = 11;

export const castle15: Level = {
  id: 'castle-15',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cheese', 'fan', 'boot'],
  gaps: [
    { x: 194, base: 162, starts: 'touch', passed: { mover: 'ball', beyond: 425 }, alive: ['ball', 'lamp'] },
    { x: 244, base: 338, starts: 'touch', passed: { mover: 'ball', beyond: 497 }, alive: ['ball', 'lamp'] },
    { x: 559, base: 338, starts: 'touch', passed: { mover: 'lamp', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 148, right: 252, y: 162 },
    { kind: 'wall', left: 242, right: 252, top: 150, base: 162 },
    { kind: 'ramp', from: { x: 242, y: 150 }, to: { x: 425, y: 169 } },
    { kind: 'wall', left: 470, right: 480, top: 100, base: 224 },
    { kind: 'ramp', from: { x: 303, y: 240 }, to: { x: 470, y: 216 } },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'tub', id: 'tub', left: 327, right: 402, base: 338 },
    { kind: 'shelf', left: 615, right: 659, y: 308 },
    { kind: 'wish', id: 'lamp', x: 635, base: 308 },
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
  watch: ['lamp', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [
    ['cheese', 'boot', 'fan'],
    ['boot', 'boot', 'fan'],
  ],
  way: ['ball', 'lamp'],
};
