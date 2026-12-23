import { dragonSneeze } from '../endings/dragon-sneeze';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 146, y: 90 } } as const;
const BALL = 11;
const AFTER_BUTTON = ['tissues', 'gap-2'] as const;

export const castle7: Level = {
  id: 'castle-7',
  character: 'dragon',
  wish: 'tissues',
  ending: dragonSneeze,
  menu: ['fan', 'boot', 'cushion'],
  gaps: [
    {
      x: 196,
      base: 170,
      starts: 'touch',
      passed: { mover: 'marble', below: 130 },
      alive: ['marble', ...AFTER_BUTTON],
    },
    { x: 455, base: 338, starts: 'touch', passed: { mover: 'marble', touches: 'button' }, alive: AFTER_BUTTON },
    { x: 578, base: 160, starts: 'power', passed: { mover: 'tissues', touches: 'hat' }, alive: [] },
  ],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 150, right: 246, y: 170 },
    { kind: 'shelf', left: 314, right: 440, y: 120 },
    { kind: 'shelf', left: 514, right: 536, y: 202 },
    { kind: 'button', id: 'button', x: 520, base: 202 },
    { kind: 'shelf', left: 536, right: 622, y: 160 },
    { kind: 'wall', left: 618, right: 632, top: 136, base: 170 },
    { kind: 'shelf', left: 630, right: 672, y: 136 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'ball', id: 'marble', x: 427, y: 108, radius: 12, isHeld: false },
    { kind: 'dominoes', id: 'domino', first: 321, step: 16, count: 6, base: 120 },
    { kind: 'wish', id: 'tissues', x: 650, base: 136 },
    { kind: 'tub', id: 'tub', left: 200, right: 340, base: 338 },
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
  links: [{ button: 'button', to: 'gap-2', wire: 'M529 203 C545 215 556 200 556 176' }],
  watch: ['tissues', 'marble', 'domino-5', 'ball'],
  goal: { mover: 'tissues', target: 'hat' },
  solutions: [['boot', 'cushion', 'fan']],
};
