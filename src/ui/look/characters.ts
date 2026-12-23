import type { Point } from '../../model/level';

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

export const CHARACTERS: Readonly<Record<string, CharacterLook>> = {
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
};
