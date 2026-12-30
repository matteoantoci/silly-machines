import { kingBath } from '../endings/king-bath';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 71 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;

export const castle19: Level = {
  id: 'castle-19',
  character: 'king',
  wish: 'bath',
  ending: kingBath,
  menu: ['boot', 'cheese', 'cushion', 'fan'],
  gaps: [
    { x: 233, base: 338, starts: 'touch', passed: { mover: 'ball', beyond: 284 }, alive: ['ball', 'gap-0'] },
    {
      x: 330,
      base: 250,
      starts: 'touch',
      passed: { mover: 'bath', below: 196 },
      alive: ['ball', 'bath', 'gap-1'],
    },
    { x: 591, base: 338, starts: 'touch', passed: { mover: 'bath', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'wall', left: 284, right: 294, top: 250, base: 338 },
    { kind: 'shelf', left: 284, right: 373, y: 250 },
    { kind: 'shelf', left: 399, right: 483, y: 232 },
    { kind: 'part', id: 'fixed-boot', part: 'boot', x: 439, base: 232, starts: 'touch' },
    { kind: 'shelf', left: 487, right: 559, y: 156 },
    { kind: 'wall', left: 657, right: 667, top: 149, base: 282 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'bath', x: 549, base: 156 },
    { kind: 'tub', id: 'tub', left: 356, right: 457, base: 338 },
    { kind: 'mat', id: 'mat', x: 691, base: 338, width: 58 },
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
  watch: ['bath', 'ball'],
  goal: { mover: 'bath', target: 'mat' },
  solutions: [['cushion', 'boot', 'cheese']],
  way: ['ball', 'bath'],
};
