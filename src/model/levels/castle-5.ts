import { kingBalloon } from '../endings/king-balloon';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;

export const castle5: Level = {
  id: 'castle-5',
  character: 'king',
  wish: 'trousers',
  ending: kingBalloon,
  menu: ['cushion', 'cheese'],
  gaps: [
    {
      x: 176,
      base: 180,
      starts: 'touch',
      passed: { mover: 'marble', below: 214 },
      alive: ['marble', 'trousers'],
    },
    { x: 412, base: 338, starts: 'touch', passed: { mover: 'trousers', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 126, right: 262, y: 180 },
    { kind: 'wall', left: 236, right: 262, top: 76, base: 152 },
    { kind: 'shelf', left: 306, right: 384, y: 219 },
    { kind: 'shelf', left: 380, right: 408, y: 211 },
    { kind: 'shelf', left: 490, right: 514, y: 254 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 388, y: 194, radius: 17, isHeld: false },
    { kind: 'wish', id: 'trousers', x: 508, base: 254 },
    { kind: 'tub', id: 'tub', left: 270, right: 372, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 604, right: 650, base: 338 },
    { kind: 'part', id: 'fixed-boot', part: 'boot', x: 542, base: 338, starts: 'touch' },
    { kind: 'mat', id: 'mat', x: 690, base: 338, width: 70 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 762, y: 294, radius: 40 },
        { x: 758, y: 246, radius: 30 },
      ],
    },
  ],
  links: [],
  watch: ['trousers', 'marble', 'ball'],
  goal: { mover: 'trousers', target: 'mat' },
  solutions: [['cheese', 'cushion']],
  way: ['ball', 'marble', 'trousers'],
};
