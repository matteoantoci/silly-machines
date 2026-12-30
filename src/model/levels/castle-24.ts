import { dragonCake } from '../endings/dragon-cake';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 74 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_SECOND_BUTTON = ['cake', 'gap-2'] as const;
const AFTER_BUTTON = ['steel', 'row-5', ...AFTER_SECOND_BUTTON] as const;

export const castle24: Level = {
  id: 'castle-24',
  character: 'dragon',
  wish: 'cake',
  ending: dragonCake,
  menu: ['boot', 'fan', 'cheese', 'magnet'],
  gaps: [
    {
      x: 191,
      base: 189,
      starts: 'touch',
      passed: { mover: 'domino-4', touches: 'button' },
      alive: ['ball', 'domino-4', 'gap-1', ...AFTER_BUTTON],
    },
    {
      x: 434,
      base: 293,
      starts: 'power',
      passed: { mover: 'row-5', touches: 'second-button' },
      alive: AFTER_BUTTON,
    },
    { x: 515, base: 139, starts: 'power', passed: { mover: 'cake', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 146, right: 387, y: 189 },
    { kind: 'wall', left: 243, right: 251, top: 185, base: 189 },
    { kind: 'dominoes', id: 'domino', first: 276, step: 15, count: 5, base: 189 },
    { kind: 'button', id: 'button', x: 359, base: 189 },
    { kind: 'wall', left: 377, right: 387, top: 132, base: 189 },
    { kind: 'shelf', left: 304, right: 334, y: 287 },
    { kind: 'ball', id: 'steel', x: 320, y: 276, radius: BALL, isHeld: false, isSteel: true },
    { kind: 'shelf', left: 420, right: 462, y: 293 },
    { kind: 'ramp', from: { x: 382, y: 316 }, to: { x: 434, y: 330 } },
    { kind: 'dominoes', id: 'row', first: 474, step: 15, count: 6, base: 338 },
    { kind: 'button', id: 'second-button', x: 572, base: 338 },
    { kind: 'shelf', left: 478, right: 640, y: 139 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'cake', x: 624, base: 139 },
    { kind: 'mat', id: 'mat', x: 678, base: 338, width: 66 },
    {
      kind: 'character',
      x: 762,
      base: 338,
      discs: [
        { x: 756, y: 292, radius: 46 },
        { x: 752, y: 246, radius: 26 },
      ],
    },
  ],
  links: [
    { button: 'button', to: 'gap-1', wire: 'M368 192 C368 214 392 210 420 210 L460 210 C500 210 500 300 434 297' },
    {
      button: 'second-button',
      to: 'gap-2',
      wire: 'M581 341 C600 342 596 310 596 270 L596 175 C596 150 584 144 562 144 L515 143',
    },
  ],
  watch: ['cake', 'row-5', 'steel', 'domino-4', 'ball'],
  goal: { mover: 'cake', target: 'mat' },
  solutions: [
    ['cheese', 'magnet', 'fan'],
    ['boot', 'magnet', 'fan'],
  ],
  way: [
    'ball',
    { x: 359, y: 172 },
    { x: 368, y: 205 },
    { x: 350, y: 268 },
    'steel',
    { x: 572, y: 324 },
    { x: 596, y: 300 },
    { x: 596, y: 170 },
    { x: 515, y: 92 },
    'cake',
  ],
};
