import { ghostTrampoline } from '../endings/ghost-trampoline';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_BUTTON = ['teddy', 'gap-2'] as const;

export const castle18: Level = {
  id: 'castle-18',
  character: 'ghost',
  wish: 'teddy',
  ending: ghostTrampoline,
  menu: ['fan', 'cushion', 'cheese', 'boot'],
  gaps: [
    { x: 195, base: 234, starts: 'touch', passed: { mover: 'ball', beyond: 301 }, alive: ['ball', ...AFTER_BUTTON] },
    {
      x: 359,
      base: 314,
      starts: 'touch',
      passed: { mover: 'ball', touches: 'button' },
      alive: ['ball', ...AFTER_BUTTON],
    },
    { x: 328, base: 140, starts: 'power', passed: { mover: 'teddy', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 147, right: 240, y: 234 },
    { kind: 'shelf', left: 311, right: 407, y: 314 },
    { kind: 'shelf', left: 500, right: 532, y: 275 },
    { kind: 'button', id: 'button', x: 512, base: 275 },
    { kind: 'wall', left: 270, right: 282, top: 114, base: 149 },
    { kind: 'shelf', left: 282, right: 439, y: 140 },
    { kind: 'wall', left: 439, right: 451, top: 131, base: 149 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'teddy', x: 395, base: 140 },
    { kind: 'tub', id: 'tub', left: 225, right: 309, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 409, right: 646, base: 338 },
    { kind: 'mat', id: 'mat', x: 690, base: 338, width: 66 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M521 278 C552 262 520 206 460 192 S332 192 328 144' }],
  watch: ['teddy', 'ball'],
  goal: { mover: 'teddy', target: 'mat' },
  solutions: [['fan', 'cushion', 'boot']],
  way: ['ball', { x: 514, y: 238 }, { x: 328, y: 104 }, 'teddy'],
};
