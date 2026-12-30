import { dragonSneeze } from '../endings/dragon-sneeze';
import { onRamp, type Level } from '../level';

const LOW_RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 82 } } as const;
const HIGH_RAMP = { from: { x: 220, y: 32 }, to: { x: 281, y: 52 } } as const;
const BALL = 14;
const AFTER_TUB = ['ball', 'marble', 'tissues', 'gap-2'] as const;

export const castle23: Level = {
  id: 'castle-23',
  character: 'dragon',
  wish: 'tissues',
  ending: dragonSneeze,
  menu: ['boot', 'cheese', 'fan', 'cushion'],
  gaps: [
    { x: 335, base: 195, starts: 'touch', passed: { mover: 'marble', touches: 'tub' }, alive: ['gap-1', ...AFTER_TUB] },
    { x: 209, base: 234, starts: 'touch', passed: { mover: 'ball', beyond: 454 }, alive: AFTER_TUB },
    {
      x: 512,
      base: 223,
      starts: 'power',
      passed: { mover: 'tissues', touches: 'hat' },
      alive: ['ball', 'tissues'],
    },
  ],
  pieces: [
    { kind: 'ramp', ...LOW_RAMP },
    { kind: 'shelf', left: 163, right: 259, y: 234 },
    { kind: 'ramp', ...HIGH_RAMP },
    { kind: 'shelf', left: 289, right: 390, y: 195 },
    { kind: 'wall', left: 381, right: 390, top: 127, base: 195 },
    { kind: 'tub', id: 'second-tub', left: 246, right: 312, base: 338 },
    { kind: 'shelf', left: 306, right: 391, y: 282 },
    { kind: 'tub', id: 'tub', left: 391, right: 438, base: 338 },
    { kind: 'ramp', from: { x: 438, y: 284 }, to: { x: 578, y: 292 } },
    { kind: 'shelf', left: 578, right: 632, y: 292 },
    { kind: 'button', id: 'button', x: 618, base: 292 },
    { kind: 'wall', left: 438, right: 448, top: 98, base: 242 },
    { kind: 'shelf', left: 448, right: 610, y: 223 },
    { kind: 'ball', id: 'ball', ...onRamp(LOW_RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', ...onRamp(HIGH_RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'tissues', x: 582, base: 223 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M627 295 C656 286 646 246 606 244 S530 248 512 227' }],
  watch: ['tissues', 'marble', 'ball'],
  goal: { mover: 'tissues', target: 'hat' },
  solutions: [
    ['boot', 'cheese', 'boot'],
    ['cushion', 'cheese', 'boot'],
  ],
  way: ['ball', { x: 336, y: 234 }, { x: 414, y: 268 }, { x: 610, y: 280 }, 'tissues'],
};
