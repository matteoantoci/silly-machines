import { dragonCake } from '../endings/dragon-cake';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 73 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_CRASH = ['cake', 'gap-2'] as const;

export const castle24: Level = {
  id: 'castle-24',
  character: 'dragon',
  wish: 'cake',
  ending: dragonCake,
  menu: ['cushion', 'cheese', 'fan', 'boot'],
  gaps: [
    {
      x: 430,
      base: 240,
      starts: 'touch',
      passed: { mover: 'marble', touches: 'button' },
      alive: ['cart', 'row-3', 'gap-1', ...AFTER_CRASH],
    },
    { x: 298, base: 338, starts: 'power', passed: { mover: 'row-3', touches: 'second-button' }, alive: AFTER_CRASH },
    { x: 515, base: 139, starts: 'power', passed: { mover: 'cake', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 150, right: 580, y: 240 },
    { kind: 'part', id: 'fixed-cushion', part: 'cushion', x: 197, base: 240, starts: 'touch' },
    { kind: 'wall', left: 258, right: 266, top: 143, base: 157 },
    { kind: 'shelf', left: 266, right: 411, y: 148 },
    { kind: 'dominoes', id: 'domino', first: 284, step: 15, count: 7, base: 148 },
    { kind: 'ball', id: 'marble', x: 397, y: 139, radius: 9, isHeld: false },
    { kind: 'wall', left: 478, right: 488, top: 148, base: 207 },
    { kind: 'wall', left: 478, right: 488, top: 233, base: 240 },
    { kind: 'button', id: 'button', x: 550, base: 240 },
    { kind: 'wall', left: 570, right: 580, top: 148, base: 240 },
    { kind: 'cart', id: 'cart', x: 369, base: 338 },
    { kind: 'wall', left: 429, right: 437, top: 326, base: 338 },
    { kind: 'dominoes', id: 'row', first: 504, step: 15, count: 4, base: 338 },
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
    {
      button: 'button',
      to: 'gap-1',
      wire: 'M559 243 C558 262 540 259 500 259 L290 259 C258 259 244 268 244 292 S262 337 298 337',
    },
    {
      button: 'second-button',
      to: 'gap-2',
      wire: 'M581 341 C600 342 596 310 596 270 L596 175 C596 150 584 144 562 144 L515 143',
    },
  ],
  watch: ['cake', 'row-3', 'cart', 'marble', 'domino-6', 'ball'],
  goal: { mover: 'cake', target: 'mat' },
  solutions: [['cheese', 'boot', 'fan']],
  way: [
    'ball',
    'marble',
    { x: 550, y: 226 },
    { x: 530, y: 259 },
    { x: 298, y: 259 },
    { x: 298, y: 310 },
    'cart',
    { x: 572, y: 324 },
    { x: 596, y: 300 },
    { x: 596, y: 170 },
    { x: 515, y: 92 },
    'cake',
  ],
};
