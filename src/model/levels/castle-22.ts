import { knightPropeller } from '../endings/knight-propeller';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const SECOND_RAMP = { from: { x: 349, y: 53 }, to: { x: 430, y: 77 } } as const;
const BALL = 11;
const AFTER_THE_KICK = ['marble', 'oil-can', 'gap-2'] as const;

export const castle22: Level = {
  id: 'castle-22',
  character: 'knight',
  wish: 'oil-can',
  ending: knightPropeller,
  menu: ['fan', 'cushion', 'boot', 'cheese'],
  gaps: [
    {
      x: 212,
      base: 247,
      starts: 'touch',
      passed: { mover: 'ball', touches: 'button' },
      alive: ['ball', 'gap-1', ...AFTER_THE_KICK],
    },
    { x: 454, base: 172, starts: 'touch', passed: { mover: 'oil-can', below: 167 }, alive: AFTER_THE_KICK },
    { x: 551, base: 274, starts: 'power', passed: { mover: 'oil-can', touches: 'mat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'ramp', ...SECOND_RAMP },
    { kind: 'shelf', left: 166, right: 262, y: 247 },
    { kind: 'shelf', left: 295, right: 349, y: 284 },
    { kind: 'button', id: 'button', x: 335, base: 284 },
    { kind: 'shelf', left: 408, right: 500, y: 172 },
    { kind: 'shelf', left: 558, right: 604, y: 137 },
    { kind: 'shelf', left: 514, right: 661, y: 274 },
    { kind: 'wall', left: 657, right: 667, top: 40, base: 208 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', ...onRamp(SECOND_RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'oil-can', x: 582, base: 137 },
    { kind: 'tub', id: 'tub', left: 262, right: 330, base: 338 },
    { kind: 'tub', id: 'second-tub', left: 390, right: 470, base: 338 },
    { kind: 'mat', id: 'mat', x: 694, base: 338, width: 62 },
    {
      kind: 'character',
      x: 764,
      base: 338,
      discs: [
        { x: 764, y: 296, radius: 34 },
        { x: 762, y: 246, radius: 30 },
      ],
    },
  ],
  links: [{ button: 'button', to: 'gap-2', wire: 'M344 287 C392 268 460 262 514 279' }],
  watch: ['oil-can', 'marble', 'ball'],
  goal: { mover: 'oil-can', target: 'mat' },
  solutions: [
    ['cushion', 'boot', 'fan'],
    ['cheese', 'boot', 'fan'],
  ],
  way: ['ball', 'marble', 'oil-can'],
};
