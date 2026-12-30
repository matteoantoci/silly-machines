import { knightCube } from '../endings/knight-cube';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 66 }, to: { x: 124, y: 81 } } as const;
const BALL = 11;

export const castle20: Level = {
  id: 'castle-20',
  character: 'clean-knight',
  wish: 'sandwich',
  ending: knightCube,
  menu: ['boot', 'magnet', 'cushion', 'fan'],
  gaps: [
    {
      x: 207,
      base: 168,
      starts: 'power',
      passed: { mover: 'sandwich', beyond: 327 },
      alive: ['ball', 'sandwich', 'gap-0'],
    },
    {
      x: 398,
      base: 338,
      starts: 'touch',
      passed: { mover: 'sandwich', beyond: 479 },
      alive: ['sandwich', 'gap-1'],
    },
    { x: 527, base: 338, starts: 'touch', passed: { mover: 'sandwich', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 124, right: 174, y: 81 },
    { kind: 'button', id: 'button', x: 160, base: 81 },
    { kind: 'shelf', left: 165, right: 253, y: 168 },
    { kind: 'shelf', left: 260, right: 290, y: 131 },
    { kind: 'wall', left: 469, right: 479, top: 263, base: 338 },
    { kind: 'wall', left: 632, right: 642, top: 299, base: 338 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'sandwich', x: 287, base: 131 },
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
  links: [
    {
      button: 'button',
      to: 'gap-0',
      wire: 'M169 84 C169 104 150 108 148 132 C146 170 162 190 207 172',
    },
  ],
  watch: ['sandwich', 'ball'],
  goal: { mover: 'sandwich', target: 'mat' },
  solutions: [
    ['fan', 'cushion', 'boot'],
    ['fan', 'boot', 'boot'],
  ],
  way: ['ball', { x: 207, y: 119 }, 'sandwich'],
};
