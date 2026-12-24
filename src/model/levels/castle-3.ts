import { dragonSneeze } from '../endings/dragon-sneeze';
import { onRamp, type Level } from '../level';

const RAMP = { from: { x: 58, y: 70 }, to: { x: 552, y: 114 } } as const;
const BALL = 11;

export const castle3: Level = {
  id: 'castle-3',
  character: 'dragon',
  wish: 'tissues',
  ending: dragonSneeze,
  menu: ['fan', 'cushion'],
  gaps: [{ x: 592, base: 188, starts: 'touch', passed: { mover: 'tissues', touches: 'hat' }, alive: [] }],
  pieces: [
    { kind: 'ramp', ...RAMP },
    { kind: 'shelf', left: 542, right: 630, y: 188 },
    { kind: 'wall', left: 630, right: 642, top: 160, base: 197 },
    { kind: 'shelf', left: 630, right: 689, y: 160 },
    { kind: 'ball', id: 'ball', ...onRamp(RAMP, 15, BALL), radius: BALL, isHeld: true },
    { kind: 'wish', id: 'tissues', x: 665, base: 160 },
    { kind: 'tub', id: 'tub', left: 532, right: 652, base: 338 },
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
  links: [],
  watch: ['tissues', 'ball'],
  goal: { mover: 'tissues', target: 'hat' },
  solutions: [['fan']],
  way: ['ball', 'tissues'],
  lesson: { teaches: 'fan' },
};
