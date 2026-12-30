import { knightCube } from '../endings/knight-cube';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 150, y: 84 } } as const;
const BALL = 11;

export const castle20: Level = {
  id: 'castle-20',
  character: 'clean-knight',
  wish: 'sandwich',
  ending: knightCube,
  menu: ['cushion', 'boot', 'fan', 'cheese'],
  gaps: [
    {
      x: 204,
      base: 161,
      starts: 'touch',
      passed: { mover: 'sandwich', beyond: 341 },
      alive: ['ball', 'sandwich', 'gap-0'],
    },
    {
      x: 401,
      base: 338,
      starts: 'touch',
      passed: { mover: 'sandwich', beyond: 474 },
      alive: ['sandwich', 'gap-1'],
    },
    { x: 525, base: 338, starts: 'touch', passed: { mover: 'sandwich', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 259, y: 161 },
    { kind: 'wall', left: 247, right: 259, top: 44, base: 113 },
    { kind: 'wall', left: 247, right: 259, top: 133, base: 161 },
    { kind: 'shelf', left: 259, right: 291, y: 123 },
    { kind: 'wall', left: 464, right: 474, top: 256, base: 338 },
    { kind: 'wall', left: 636, right: 646, top: 296, base: 338 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'sandwich', x: 286, base: 123 },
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
  links: [],
  watch: ['sandwich', 'ball'],
  goal: { mover: 'sandwich', target: 'mat' },
  solutions: [['fan', 'cushion', 'boot']],
  way: ['ball', 'sandwich'],
};
