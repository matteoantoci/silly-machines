import { kingBath } from '../endings/king-bath';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 67 }, to: { x: 146, y: 87 } } as const;
const BALL = 11;
const AFTER_BUTTON = ['bath', 'gap-2'] as const;

export const castle9: Level = {
  id: 'castle-9',
  character: 'king',
  wish: 'bath',
  ending: kingBath,
  menu: ['cushion', 'fan', 'cheese', 'boot'],
  gaps: [
    {
      x: 205,
      base: 212,
      starts: 'touch',
      passed: { mover: 'marble', below: 231 },
      alive: ['marble', ...AFTER_BUTTON],
    },
    { x: 400, base: 307, starts: 'touch', passed: { mover: 'marble', touches: 'button' }, alive: AFTER_BUTTON },
    { x: 318, base: 141, starts: 'power', passed: { mover: 'bath', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 155, right: 286, y: 212 },
    { kind: 'wall', left: 262, right: 274, top: 80, base: 175 },
    { kind: 'shelf', left: 318, right: 390, y: 225 },
    { kind: 'dominoes', id: 'domino', first: 334, step: 14, count: 3, base: 225 },
    { kind: 'ball', id: 'marble', x: 382, y: 216, radius: 9, isHeld: false },
    { kind: 'shelf', left: 352, right: 448, y: 307 },
    { kind: 'shelf', left: 478, right: 520, y: 247 },
    { kind: 'button', id: 'button', x: 492, base: 247 },
    { kind: 'shelf', left: 278, right: 452, y: 141 },
    { kind: 'ramp', from: { x: 452, y: 142 }, to: { x: 614, y: 314 } },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'bath', x: 411, base: 141 },
    { kind: 'tub', id: 'tub', left: 236, right: 346, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 452, right: 560, base: 338 },
    { kind: 'mat', id: 'mat', x: 660, base: 338, width: 90 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M501 250 C512 198 420 178 318 145' }],
  watch: ['bath', 'marble', 'domino-2', 'ball'],
  goal: { mover: 'bath', target: 'mat' },
  solutions: [['cheese', 'boot', 'fan']],
};
