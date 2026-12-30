import type { Cue } from '../../model/cue';
import type { Character, Level, Point } from '../../model/level';
import type { Wish } from '../../model/wishes';

export interface OpeningPose {
  readonly at: number;
  readonly angle?: number;
  readonly stretch?: number;
  readonly right?: number;
  readonly up?: number;
}

export interface Tickle {
  readonly from: number;
  readonly until: number;
  readonly spots: readonly (Point & { readonly angle: number })[];
}

export interface OpeningLook {
  readonly poses: readonly OpeningPose[];
  readonly tickle: Tickle | null;
  readonly sound?: Cue;
}

type OpeningId = `${Character} ${Wish}`;

export const openingId = ({ character, wish }: Pick<Level, 'character' | 'wish'>): OpeningId => `${character} ${wish}`;

export const OPENINGS: Readonly<Partial<Record<OpeningId, OpeningLook>>> = {
  'king trousers': {
    poses: [
      { at: 0 },
      { at: 0.2, angle: 0.07 },
      { at: 0.35, angle: -0.07 },
      { at: 0.5, angle: 0.07 },
      { at: 0.65, angle: -0.07 },
      { at: 0.8, stretch: 0.94 },
      { at: 0.98, up: 12, stretch: 1.04 },
      { at: 1.16, stretch: 0.95 },
      { at: 1.4 },
    ],
    tickle: null,
  },
  'ghost lamp': {
    poses: [
      { at: 0 },
      { at: 0.2, stretch: 0.94 },
      ...Array.from({ length: 10 }, (_, i) => ({
        at: 0.28 + i * 0.07,
        stretch: 0.92,
        right: i % 2 === 0 ? 2.5 : -2.5,
      })),
      { at: 1.15, stretch: 1.05 },
      { at: 1.4 },
    ],
    tickle: {
      from: 0.2,
      until: 1.05,
      spots: [
        { x: -0.02, y: 0.3, angle: Math.PI },
        { x: -0.04, y: 0.4, angle: Math.PI },
        { x: 1, y: 0.42, angle: 0 },
        { x: 1.02, y: 0.52, angle: 0 },
      ],
    },
  },
  'knight oil-can': {
    poses: [
      { at: 0 },
      { at: 0.3, angle: 0.1 },
      { at: 0.55, angle: 0.1 },
      { at: 0.62, angle: 0.02 },
      { at: 0.85, angle: 0.02 },
      { at: 0.92, angle: -0.06 },
      { at: 1.15, angle: -0.06 },
      { at: 1.25 },
    ],
    tickle: {
      from: 0.25,
      until: 1.2,
      spots: [
        { x: 0, y: 0.45, angle: -2.8 },
        { x: -0.04, y: 0.53, angle: Math.PI },
        { x: 1, y: 0.45, angle: -0.4 },
        { x: 1.04, y: 0.53, angle: 0 },
      ],
    },
    sound: { at: 0, sound: 'squeak', gain: 0.4, delay: 0.3 },
  },
  'dragon tissues': {
    poses: [
      { at: 0 },
      { at: 0.25, angle: 0.05, stretch: 1.02 },
      { at: 0.37, angle: 0.025, stretch: 1.02 },
      { at: 0.49, angle: 0.06, stretch: 1.03 },
      { at: 0.61, angle: 0.035, stretch: 1.03 },
      { at: 0.95, angle: 0.09, stretch: 1.06 },
      { at: 1.2, angle: -0.03, stretch: 0.96 },
      { at: 1.5 },
    ],
    tickle: {
      from: 0.1,
      until: 1.05,
      spots: [
        { x: 0.0, y: 0.23, angle: -2.6 },
        { x: 0.07, y: 0.2, angle: -2 },
        { x: 0.15, y: 0.2, angle: -1.4 },
      ],
    },
  },
  'king bath': {
    poses: [
      { at: 0 },
      { at: 0.25, angle: -0.08 },
      { at: 0.55, angle: -0.1, stretch: 1.02 },
      { at: 0.75, angle: 0.08, stretch: 0.97 },
      { at: 0.95, angle: 0.08, right: 5 },
      { at: 1.15, angle: 0.03, right: 5 },
      { at: 1.45 },
    ],
    tickle: {
      from: 0.15,
      until: 1.1,
      spots: [
        { x: 0.02, y: 0.44, angle: -2.6 },
        { x: -0.05, y: 0.55, angle: Math.PI },
        { x: 0.92, y: 0.44, angle: -0.5 },
        { x: 0.98, y: 0.55, angle: 0 },
      ],
    },
  },
  'ghost teddy': {
    poses: [
      { at: 0 },
      { at: 0.25, angle: -0.09 },
      { at: 0.55, angle: 0.09 },
      { at: 0.85, angle: -0.09 },
      { at: 1.15, angle: 0.06 },
      { at: 1.45 },
    ],
    tickle: null,
  },
  'dragon marshmallow': {
    poses: [
      { at: 0 },
      { at: 0.2, stretch: 0.95 },
      { at: 0.35, stretch: 1.03 },
      { at: 0.5, stretch: 0.95 },
      { at: 0.65, stretch: 1.03 },
      { at: 0.95, angle: -0.08, stretch: 1.03 },
      { at: 1.15, angle: -0.08, stretch: 1.03 },
      { at: 1.45 },
    ],
    tickle: {
      from: 0.1,
      until: 0.75,
      spots: [
        { x: 0.12, y: 0.62, angle: Math.PI },
        { x: 0.1, y: 0.72, angle: Math.PI },
        { x: 0.12, y: 0.82, angle: Math.PI },
      ],
    },
  },
  'dragon cake': {
    poses: [
      { at: 0 },
      { at: 0.2, stretch: 0.94 },
      { at: 0.4, up: 7, stretch: 1.04 },
      { at: 0.6, stretch: 0.92 },
      { at: 0.75, angle: 0.09 },
      { at: 1.1, angle: 0.12, stretch: 1.04 },
      { at: 1.25, angle: -0.06, stretch: 0.95 },
      { at: 1.5 },
    ],
    tickle: null,
  },
  'clean-knight sandwich': {
    poses: [
      { at: 0 },
      { at: 0.18, stretch: 0.92 },
      { at: 0.34, up: 9, stretch: 1.04 },
      { at: 0.5, stretch: 0.92 },
      { at: 0.66, up: 9, stretch: 1.04 },
      { at: 0.82, stretch: 0.94 },
      { at: 1.0, angle: -0.08 },
      { at: 1.2, angle: -0.08 },
      { at: 1.4 },
    ],
    tickle: null,
  },
};
