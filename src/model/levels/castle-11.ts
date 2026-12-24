import { dragonSneeze } from '../endings/dragon-sneeze';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_BUTTON = ['cart', 'tower', 'tissues', 'gap-2'] as const;

export const castle11: Level = {
  id: 'castle-11',
  character: 'dragon',
  wish: 'tissues',
  ending: dragonSneeze,
  menu: ['cheese', 'fan', 'cushion'],
  gaps: [
    {
      x: 208,
      base: 240,
      starts: 'touch',
      passed: { mover: 'marble', below: 148 },
      alive: ['marble', ...AFTER_BUTTON],
    },
    { x: 424, base: 236, starts: 'touch', passed: { mover: 'marble', touches: 'button' }, alive: AFTER_BUTTON },
    { x: 560, base: 338, starts: 'power', passed: { mover: 'tissues', touches: 'hat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 158, right: 258, y: 240 },
    { kind: 'shelf', left: 266, right: 396, y: 148 },
    { kind: 'shelf', left: 372, right: 467, y: 236 },
    { kind: 'shelf', left: 490, right: 552, y: 247 },
    { kind: 'button', id: 'button', x: 540, base: 247 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 382, y: 139, radius: 9, isHeld: false },
    { kind: 'dominoes', id: 'domino', first: 284, step: 15, count: 6, base: 148 },
    { kind: 'cart', id: 'cart', x: 628, base: 338 },
    { kind: 'tower', id: 'tower', x: 692, base: 338, top: 128, left: -48, right: 8, tilt: 0.15 },
    { kind: 'wish', id: 'tissues', x: 673, base: 128 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 756, y: 292, radius: 46 },
        { x: 752, y: 246, radius: 26 },
      ],
    },
    { kind: 'target', id: 'hat', x: 758, y: 214, width: 52, height: 16 },
  ],
  links: [{ button: 'button', to: 'gap-2', wire: 'M549 250 C562 264 538 274 532 292 S530 334 548 337' }],
  watch: ['tissues', 'cart', 'marble', 'domino-5', 'ball'],
  goal: { mover: 'tissues', target: 'hat' },
  solutions: [['cushion', 'cheese', 'fan']],
  way: ['ball', 'marble', 'cart', 'tissues'],
};
