import type { Character, Point } from '../../model/level';

export interface CharacterLook {
  readonly picture: string;
  readonly width: number;
  readonly height: number;
  readonly shadow: number;
  readonly eyes: readonly Point[];
  readonly pupil: { readonly radius: number; readonly reach: number };
  readonly face: Point & { readonly size: number };
  readonly noseBubble: (Point & { readonly radius: number }) | null;
}

export const CHARACTERS: Readonly<Record<Character, CharacterLook>> = {
  dragon: {
    picture: 'dragon',
    width: 120,
    height: 130,
    shadow: 118,
    eyes: [
      { x: 0.298, y: 0.226 },
      { x: 0.463, y: 0.243 },
    ],
    pupil: { radius: 2.5, reach: 2.7 },
    face: { x: 0.4, y: 0.225, size: 0.76 },
    noseBubble: { x: 0.02, y: 0.3, radius: 9 },
  },
  king: {
    picture: 'king',
    width: 91.2,
    height: 130,
    shadow: 88,
    eyes: [
      { x: 0.259, y: 0.283 },
      { x: 0.486, y: 0.289 },
    ],
    pupil: { radius: 2.45, reach: 2.7 },
    face: { x: 0.4, y: 0.25, size: 0.82 },
    noseBubble: null,
  },
  ghost: {
    picture: 'ghost',
    width: 84.1,
    height: 130,
    shadow: 78,
    eyes: [
      { x: 0.256, y: 0.284 },
      { x: 0.496, y: 0.29 },
    ],
    pupil: { radius: 2.35, reach: 2.6 },
    face: { x: 0.46, y: 0.22, size: 0.94 },
    noseBubble: null,
  },
  knight: {
    picture: 'knight',
    width: 73.4,
    height: 130,
    shadow: 70,
    eyes: [
      { x: 0.294, y: 0.352 },
      { x: 0.55, y: 0.357 },
    ],
    pupil: { radius: 2.3, reach: 2.4 },
    face: { x: 0.5, y: 0.31, size: 0.86 },
    noseBubble: null,
  },
  'clean-knight': {
    picture: 'knight-clean',
    width: 73.4,
    height: 130,
    shadow: 70,
    eyes: [
      { x: 0.294, y: 0.352 },
      { x: 0.55, y: 0.357 },
    ],
    pupil: { radius: 2.3, reach: 2.4 },
    face: { x: 0.5, y: 0.31, size: 0.86 },
    noseBubble: null,
  },
};
