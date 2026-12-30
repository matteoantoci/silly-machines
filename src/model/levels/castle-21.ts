import { ghostLantern } from '../endings/ghost-lantern';
import { onRamp, type Level } from '../level';

const LEFT_RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const RIGHT_RAMP = { from: { x: 653, y: 47 }, to: { x: 609, y: 70 } } as const;
const BALL = 11;
const MARBLE = 14;

export const castle21: Level = {
  id: 'castle-21',
  character: 'ghost',
  wish: 'lamp',
  ending: ghostLantern,
  menu: ['cushion', 'magnet', 'boot', 'fan'],
  gaps: [
    {
      x: 179,
      base: 242,
      starts: 'touch',
      passed: { mover: 'ball', touches: 'button' },
      alive: ['ball', 'marble', 'lamp', 'gap-1', 'gap-2'],
    },
    {
      x: 591,
      base: 168,
      starts: 'touch',
      passed: { mover: 'lamp', below: 220 },
      alive: ['marble', 'lamp', 'gap-2'],
    },
    { x: 683, base: 260, starts: 'power', passed: { mover: 'lamp', touches: 'mat' }, alive: ['lamp'] },
  ],
  pieces: [
    { kind: 'ramp', ...LEFT_RAMP },
    { kind: 'shelf', left: 133, right: 229, y: 242 },
    { kind: 'tub', id: 'tub', left: 250, right: 340, base: 338 },
    { kind: 'shelf', left: 313, right: 361, y: 214 },
    { kind: 'button', id: 'button', x: 339, base: 214 },
    { kind: 'wall', left: 351, right: 361, top: 135, base: 214 },
    { kind: 'ramp', from: RIGHT_RAMP.to, to: RIGHT_RAMP.from },
    { kind: 'shelf', left: 521, right: 643, y: 168 },
    { kind: 'shelf', left: 456, right: 496, y: 180 },
    { kind: 'ramp', from: { x: 381, y: 249 }, to: { x: 531, y: 301 } },
    { kind: 'wall', left: 521, right: 531, top: 115, base: 199 },
    { kind: 'wall', left: 521, right: 531, top: 287, base: 301 },
    { kind: 'shelf', left: 669, right: 713, y: 260 },
    { kind: 'ball', id: 'ball', ...onRamp(LEFT_RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', ...onRamp(RIGHT_RAMP, 15, -MARBLE), radius: MARBLE, isHeld: true },
    { kind: 'wish', id: 'lamp', x: 476, base: 180 },
    { kind: 'mat', id: 'mat', x: 651, base: 338, width: 66 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M348 217 C346 300 420 355 560 356 C692 357 704 346 692 266' }],
  watch: ['lamp', 'marble', 'ball'],
  goal: { mover: 'lamp', target: 'mat' },
  solutions: [['boot', 'cushion', 'magnet']],
  way: ['ball', { x: 330, y: 184 }, { x: 356, y: 118 }, { x: 515, y: 110 }, 'lamp'],
};
