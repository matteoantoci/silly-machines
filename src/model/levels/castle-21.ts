import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const LEFT_RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const RIGHT_RAMP = { from: { x: 698, y: 41 }, to: { x: 658, y: 56 } } as const;
const BALL = 11;
const MARBLE = 14;
const BOTH_SIDES = ['ball', 'marble', 'lamp', 'gap-2'] as const;

export const castle21: Level = {
  id: 'castle-21',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cushion', 'fan', 'cheese', 'boot'],
  gaps: [
    { x: 182, base: 242, starts: 'touch', passed: { mover: 'ball', beyond: 365 }, alive: ['gap-1', ...BOTH_SIDES] },
    { x: 619, base: 167, starts: 'touch', passed: { mover: 'lamp', below: 224 }, alive: BOTH_SIDES },
    {
      x: 409,
      base: 287,
      starts: 'touch',
      passed: { mover: 'lamp', touches: 'mat' },
      alive: ['ball', 'lamp', 'gap-2'],
    },
  ],
  pieces: [
    { kind: 'ramp', ...LEFT_RAMP },
    { kind: 'shelf', left: 136, right: 232, y: 242 },
    { kind: 'tub', id: 'tub', left: 250, right: 349, base: 338 },
    { kind: 'shelf', left: 363, right: 586, y: 287 },
    { kind: 'wall', left: 464, right: 474, top: 87, base: 232 },
    { kind: 'wall', left: 464, right: 474, top: 253, base: 287 },
    { kind: 'ramp', from: RIGHT_RAMP.to, to: RIGHT_RAMP.from },
    { kind: 'wall', left: 690, right: 700, top: 50, base: 176 },
    { kind: 'shelf', left: 563, right: 690, y: 167 },
    { kind: 'wall', left: 563, right: 572, top: 136, base: 167 },
    { kind: 'shelf', left: 520, right: 559, y: 184 },
    { kind: 'ball', id: 'ball', ...onRamp(LEFT_RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', ...onRamp(RIGHT_RAMP, 15, -MARBLE), radius: MARBLE, isHeld: true },
    { kind: 'wish', id: 'lamp', x: 535, base: 184 },
    { kind: 'mat', id: 'mat', x: 692, base: 338, width: 66 },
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
  watch: ['lamp', 'marble', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [['boot', 'cushion', 'fan']],
  way: ['ball', { x: 469, y: 241 }, { x: 600, y: 95 }, 'lamp'],
};
