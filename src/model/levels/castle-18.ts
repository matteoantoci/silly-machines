import { ghostTrampoline } from '../endings/ghost-trampoline';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_BUTTON = ['steel', 'teddy', 'gap-2'] as const;

export const castle18: Level = {
  id: 'castle-18',
  character: 'ghost',
  wish: 'teddy',
  ending: ghostTrampoline,
  menu: ['fan', 'boot', 'cheese', 'magnet'],
  gaps: [
    {
      x: 194,
      base: 165,
      starts: 'touch',
      passed: { mover: 'ball', touches: 'button' },
      alive: ['ball', ...AFTER_BUTTON],
    },
    { x: 494, base: 192, starts: 'power', passed: { mover: 'steel', beyond: 452 }, alive: AFTER_BUTTON },
    { x: 482, base: 338, starts: 'touch', passed: { mover: 'teddy', touches: 'mat' }, alive: ['steel', 'teddy'] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 148, right: 252, y: 165 },
    { kind: 'wall', left: 242, right: 252, top: 153, base: 165 },
    { kind: 'ramp', from: { x: 270, y: 236 }, to: { x: 302, y: 252 } },
    { kind: 'shelf', left: 302, right: 358, y: 252 },
    { kind: 'button', id: 'button', x: 334, base: 252 },
    { kind: 'wall', left: 302, right: 312, top: 54, base: 170 },
    { kind: 'shelf', left: 302, right: 356, y: 170 },
    { kind: 'shelf', left: 480, right: 524, y: 192 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'steel', x: 334, y: 157, radius: 13, isHeld: false, isSteel: true },
    { kind: 'tub', id: 'tub', left: 310, right: 434, base: 338 },
    { kind: 'wall', left: 598, right: 642, top: 300, base: 338 },
    { kind: 'wish', id: 'teddy', x: 620, base: 300 },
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
  links: [{ button: 'button', to: 'gap-1', wire: 'M343 255 C372 266 420 262 446 240 S482 222 494 196' }],
  watch: ['teddy', 'steel', 'ball'],
  goal: { mover: 'teddy', target: 'mat' },
  solutions: [['cheese', 'magnet', 'boot']],
  way: ['ball', { x: 330, y: 240 }, 'steel', 'teddy'],
};
