import hello from '../art/clips/professor-hello.json';
import idle from '../art/clips/professor-idle.json';
import type { Point } from '../../model/level';
import type { Cell } from './clips';
import type { EyesLook } from './pupils';
import type { LayerLook } from './workshop';

const PICTURE = { width: 607, height: 829 } as const;
const HEIGHT = 150;

interface ProfessorLook extends EyesLook {
  readonly picture: string;
  readonly head: LayerLook;
  readonly body: LayerLook;
  readonly arm: LayerLook;
  readonly nightCap: LayerLook;
}

const layer = (picture: string, [left, top, width, height]: readonly [number, number, number, number]): LayerLook => ({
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
  head: layer('professor-head', [54, 0, 500, 383]),
  body: layer('professor-body', [0, 332, 511, 497]),
  arm: layer('professor-arm', [433, 360, 174, 169]),
  nightCap: layer('night-cap', [116, -46, 418, 227]),
};

export type ProfessorClip = 'hello' | 'idle';

interface ProfessorCell extends Cell {
  readonly left: number;
  readonly top: number;
}

interface ProfessorClipLook {
  readonly pixelsPerPoint: number;
  readonly cells: readonly ProfessorCell[];
  readonly frames: readonly { readonly cell: number; readonly seconds: number }[];
}

export const PROFESSOR_CLIPS: Readonly<Record<ProfessorClip, ProfessorClipLook>> = { hello, idle };

const REACHES = Object.values(PROFESSOR_CLIPS).flatMap(({ pixelsPerPoint, cells }) =>
  cells.map(({ left, top, width, height }) => ({
    left,
    top,
    right: left + width / pixelsPerPoint,
    bottom: top + height / pixelsPerPoint,
  }))
);

export const CLIP_BOX = {
  left: Math.floor(Math.min(...REACHES.map(({ left }) => left))),
  top: Math.floor(Math.min(...REACHES.map(({ top }) => top))),
  right: Math.ceil(Math.max(...REACHES.map(({ right }) => right))),
  bottom: Math.ceil(Math.max(...REACHES.map(({ bottom }) => bottom))),
} as const;

export const fromTheFoot = ({ x, y }: Point): Point => ({
  x: (x - 0.5) * PROFESSOR.width,
  y: (y - 1) * PROFESSOR.height,
});

export const NECK = { x: 320 / PICTURE.width, y: 372 / PICTURE.height } as const;
export const ELBOW = { x: 472 / PICTURE.width, y: 491 / PICTURE.height } as const;
export const PALM = { x: 560 / PICTURE.width, y: 398 / PICTURE.height } as const;
export const POCKET = { x: 466 / PICTURE.width, y: 602 / PICTURE.height } as const;
