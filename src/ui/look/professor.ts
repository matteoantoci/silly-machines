import type { EyesLook } from './pupils';

const PICTURE = { width: 607, height: 829 } as const;
const HEIGHT = 150;

interface ProfessorLook extends EyesLook {
  readonly picture: string;
  readonly arm: {
    readonly picture: string;
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  };
}

export const PROFESSOR: ProfessorLook = {
  picture: 'professor',
  width: (HEIGHT * PICTURE.width) / PICTURE.height,
  height: HEIGHT,
  eyes: [
    { x: 0.429, y: 0.209 },
    { x: 0.62, y: 0.208 },
  ],
  pupil: { radius: 2.3, reach: 2.6 },
  arm: {
    picture: 'professor-arm',
    left: 433 / PICTURE.width,
    top: 360 / PICTURE.height,
    width: 174 / PICTURE.width,
    height: 169 / PICTURE.height,
  },
};

export const ELBOW = { x: 472 / PICTURE.width, y: 491 / PICTURE.height } as const;
export const PALM = { x: 560 / PICTURE.width, y: 398 / PICTURE.height } as const;
export const POCKET = { x: 466 / PICTURE.width, y: 602 / PICTURE.height } as const;
