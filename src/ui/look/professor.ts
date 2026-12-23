import type { Point } from '../../model/level';
import type { EyesLook } from './pupils';

const PICTURE = { width: 607, height: 829 } as const;
const HEIGHT = 150;

interface PieceLook {
  readonly picture: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface ProfessorLook extends EyesLook {
  readonly picture: string;
  readonly head: PieceLook;
  readonly body: PieceLook;
  readonly arm: PieceLook;
  readonly nightCap: PieceLook;
}

const piece = (picture: string, [left, top, width, height]: readonly [number, number, number, number]): PieceLook => ({
  picture,
  left: left / PICTURE.width,
  top: top / PICTURE.height,
  width: width / PICTURE.width,
  height: height / PICTURE.height,
});

export const PROFESSOR: ProfessorLook = {
  picture: 'professor',
  width: (HEIGHT * PICTURE.width) / PICTURE.height,
  height: HEIGHT,
  eyes: [
    { x: 0.429, y: 0.209 },
    { x: 0.62, y: 0.208 },
  ],
  pupil: { radius: 2.3, reach: 2.6 },
  head: piece('professor-head', [54, 0, 500, 383]),
  body: piece('professor-body', [0, 332, 511, 497]),
  arm: piece('professor-arm', [433, 360, 174, 169]),
  nightCap: piece('night-cap', [116, -46, 418, 227]),
};

export const fromTheFoot = ({ x, y }: Point): Point => ({
  x: (x - 0.5) * PROFESSOR.width,
  y: (y - 1) * PROFESSOR.height,
});

export const NECK = { x: 320 / PICTURE.width, y: 372 / PICTURE.height } as const;
export const ELBOW = { x: 472 / PICTURE.width, y: 491 / PICTURE.height } as const;
export const PALM = { x: 560 / PICTURE.width, y: 398 / PICTURE.height } as const;
export const POCKET = { x: 466 / PICTURE.width, y: 602 / PICTURE.height } as const;
