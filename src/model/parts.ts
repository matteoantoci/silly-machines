import type { Cue } from './cue';
import type { Shape } from './run/shape';

export type Part = 'cushion' | 'cheese' | 'fan' | 'boot' | 'magnet';
export type Start = 'touch' | 'power';

export interface Force {
  readonly kind: 'wind' | 'pull';
  readonly seconds: number;
}

export interface Reaction {
  readonly cues: readonly Cue[];
  readonly force: Force | null;
  readonly hop: { readonly speed: number; readonly spin: number } | null;
  readonly kick: { readonly speed: number; readonly up: number; readonly heel: number } | null;
}

interface PartPlan {
  readonly shapes: readonly Shape[];
  readonly movesOn: readonly Start[];
  readonly reactions: Readonly<Partial<Record<Start, Reaction>>>;
}

export const FAN_HEAD = 49;
export const WIND_SECONDS = 2.6;
export const PULL_SECONDS = 2.4;
export const POLE = { x: -18, y: -49 } as const;
export const WIRE_SECONDS = 0.5;

const POP: Cue = { at: 0, sound: 'pop' };
const BLOW: Reaction = {
  cues: [{ at: 0, sound: 'fan', seconds: WIND_SECONDS }],
  force: { kind: 'wind', seconds: WIND_SECONDS },
  hop: null,
  kick: null,
};
const PULL: Reaction = {
  cues: [{ at: 0, sound: 'hum', seconds: PULL_SECONDS }],
  force: { kind: 'pull', seconds: PULL_SECONDS },
  hop: null,
  kick: null,
};
const KICK = { speed: 380, up: 240, heel: -34 } as const;

export const SPARK: Reaction = { cues: [POP], force: null, hop: null, kick: null };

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
      { form: 'disc', x: 3, y: -FAN_HEAD, radius: 19 },
    ],
    movesOn: ['power'],
    reactions: { power: BLOW },
  },
  boot: {
    shapes: [
      {
        form: 'outline',
        points: [
          { x: -40, y: 0 },
          { x: -38, y: -62 },
          { x: -4, y: -62 },
          { x: 8, y: -32 },
          { x: 8, y: 0 },
        ],
      },
      {
        form: 'outline',
        points: [
          { x: 0, y: 0 },
          { x: 0, y: -34 },
          { x: 12, y: -31 },
          { x: 36, y: -23 },
          { x: 41, y: -12 },
          { x: 41, y: 0 },
        ],
      },
    ],
    movesOn: ['power'],
    reactions: {
      touch: { ...SPARK, cues: [{ at: 0, sound: 'kick' }], kick: KICK },
      power: { ...SPARK, hop: { speed: 200, spin: -0.2 } },
    },
  },
  magnet: {
    shapes: [
      { form: 'block', x: 8, y: -4, width: 34, height: 8, round: 0 },
      { form: 'block', x: 10, y: -20, width: 8, height: 26, round: 0 },
      { form: 'block', x: 2, y: -49, width: 36, height: 38, round: 4 },
    ],
    movesOn: [],
    reactions: { power: PULL },
  },
};

export const isElectrical = (part: Part): boolean =>
  Object.values(PARTS[part].reactions).some(({ force }) => force !== null);
