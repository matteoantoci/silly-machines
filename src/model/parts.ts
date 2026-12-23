import type { Cue } from './cue';
import type { Shape } from './run/shape';

export type Part = 'cushion' | 'cheese' | 'fan';
export type Start = 'touch' | 'power';

export interface Reaction {
  readonly cues: readonly Cue[];
  readonly isBlowing: boolean;
  readonly hop: { readonly speed: number; readonly spin: number } | null;
}

interface PartPlan {
  readonly shapes: readonly Shape[];
  readonly movesOn: readonly Start[];
  readonly reactions: Readonly<Partial<Record<Start, Reaction>>>;
}

export const WIND_SECONDS = 2.6;
export const WIRE_SECONDS = 0.5;

const POP: Cue = { at: 0, sound: 'pop' };
const BLOW: Reaction = { cues: [{ at: 0, sound: 'fan', seconds: WIND_SECONDS }], isBlowing: true, hop: null };

export const SPARK: Reaction = { cues: [POP], isBlowing: false, hop: null };

export const PARTS: Readonly<Record<Part, PartPlan>> = {
  cushion: {
    shapes: [{ form: 'block', x: 0, y: -13, width: 86, height: 26, round: 8 }],
    movesOn: [],
    reactions: { power: { ...SPARK, cues: [POP, { at: 0.8, sound: 'squeak', rate: 0.7 }] } },
  },
  cheese: {
    shapes: [
      {
        form: 'outline',
        points: [
          { x: -42, y: 0 },
          { x: -36, y: -65 },
          { x: -10.53, y: -65 },
          { x: 45, y: -4 },
          { x: 45, y: 0 },
        ],
      },
    ],
    movesOn: ['power'],
    reactions: { power: { ...SPARK, hop: { speed: 230, spin: 0.3 } } },
  },
  fan: {
    shapes: [
      { form: 'block', x: -8, y: -4, width: 34, height: 8, round: 0 },
      { form: 'block', x: -10, y: -20, width: 8, height: 24, round: 0 },
      { form: 'disc', x: 3, y: -49, radius: 19 },
    ],
    movesOn: ['touch', 'power'],
    reactions: { touch: BLOW, power: BLOW },
  },
};
