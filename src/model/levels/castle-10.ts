import { ghostTrampoline } from '../endings/ghost-trampoline';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 146, y: 86 } } as const;
const BALL = 11;

export const castle10: Level = {
  id: 'castle-10',
  character: 'ghost',
  wish: 'teddy',
  ending: ghostTrampoline,
  menu: ['boot', 'cheese', 'cushion', 'fan'],
  gaps: [
    { x: 208, base: 239, starts: 'touch', passed: { mover: 'ball', beyond: 340 }, alive: ['ball', 'teddy', 'gap-1'] },
    { x: 354, base: 225, starts: 'touch', passed: { mover: 'teddy', below: 235 }, alive: ['teddy'] },
    { x: 546, base: 326, starts: 'touch', passed: { mover: 'teddy', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 258, y: 239 },
    { kind: 'shelf', left: 266, right: 332, y: 145 },
    { kind: 'shelf', left: 302, right: 511, y: 225 },
    { kind: 'wall', left: 302, right: 314, top: 234, base: 338 },
    { kind: 'shelf', left: 500, right: 592, y: 326 },
    { kind: 'wall', left: 648, right: 658, top: 270, base: 338 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'teddy', x: 442, base: 225 },
    { kind: 'tub', id: 'tub', left: 194, right: 298, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 588, right: 648, base: 338 },
    { kind: 'mat', id: 'mat', x: 692, base: 338, width: 62 },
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
  watch: ['teddy', 'ball'],
  goal: { mover: 'teddy', target: 'mat' },
  solutions: [
    ['cushion', 'fan', 'boot'],
    ['cushion', 'cheese', 'boot'],
  ],
};
