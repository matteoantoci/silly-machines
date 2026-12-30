import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 146, y: 86 } } as const;
const BALL = 11;

export const castle15: Level = {
  id: 'castle-15',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['boot', 'magnet', 'cheese'],
  gaps: [
    { x: 194, base: 162, starts: 'touch', passed: { mover: 'ball', beyond: 425 }, alive: ['ball', 'lamp'] },
    { x: 244, base: 338, starts: 'touch', passed: { mover: 'ball', touches: 'button' }, alive: ['ball', 'lamp'] },
    { x: 676, base: 262, starts: 'power', passed: { mover: 'lamp', touches: 'mat' }, alive: ['lamp'] },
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
    { kind: 'button', id: 'button', x: 526, base: 338 },
    { kind: 'wall', left: 546, right: 556, top: 296, base: 338 },
    { kind: 'shelf', left: 512, right: 572, y: 262 },
    { kind: 'wish', id: 'lamp', x: 542, base: 262 },
    { kind: 'shelf', left: 662, right: 706, y: 262 },
    { kind: 'mat', id: 'mat', x: 642, base: 338, width: 66 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M535 341 C560 360 684 366 698 334 S694 288 676 266' }],
  watch: ['lamp', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [
    ['cheese', 'boot', 'magnet'],
    ['boot', 'boot', 'magnet'],
  ],
  way: ['ball', { x: 528, y: 326 }, 'lamp'],
};
