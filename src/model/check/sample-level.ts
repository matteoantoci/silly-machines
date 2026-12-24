import type { Ending } from '../ending';
import type { Gap, Level } from '../level';

export const shortEnding: Ending = {
  clip: 'king-trousers',
  delay: 0,
  seconds: 0.5,
  frames: [0],
  cues: [],
  ride: null,
  rest: null,
};

export const sampleGap = (gap: Partial<Gap>): Gap => ({
  x: 420,
  base: 338,
  starts: 'touch',
  passed: { mover: 'ball', touches: 'bell' },
  alive: [],
  ...gap,
});

export const sampleLevel: Level = {
  id: 'castle-1',
  character: 'king',
  wish: 'trousers',
  ending: shortEnding,
  menu: ['cushion', 'cheese'],
  gaps: [sampleGap({})],
  pieces: [
    { kind: 'ball', id: 'ball', x: 420, y: 150, radius: 11, isHeld: true },
    { kind: 'target', id: 'bell', x: 560, y: 300, width: 30, height: 38 },
  ],
  links: [],
  watch: ['ball'],
  goal: { mover: 'ball', target: 'bell' },
  solutions: [['cheese']],
  way: ['ball'],
};
