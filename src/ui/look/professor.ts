import hello from '../art/clips/professor-hello.json';
import idle from '../art/clips/professor-idle.json';
import pocket from '../art/clips/professor-pocket.json';
import toBed from '../art/clips/professor-to-bed.json';
import wakeUp from '../art/clips/professor-wake-up.json';
import yawn from '../art/clips/professor-yawn.json';
import type { Cell } from './clips';
import type { EyesLook } from './pupils';
import type { LayerLook } from './workshop';

const PICTURE = { width: 607, height: 829 } as const;
const HEIGHT = 150;

interface ProfessorLook extends EyesLook {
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

export type ProfessorClip = 'hello' | 'idle' | 'pocket' | 'yawn' | 'to-bed' | 'wake-up';

interface ProfessorCell extends Cell {
  readonly left: number;
  readonly top: number;
}

export interface ProfessorClipLook {
  readonly pixelsPerPoint: number;
  readonly cells: readonly ProfessorCell[];
  readonly frames: readonly { readonly cell: number; readonly seconds: number }[];
}

export const PROFESSOR_CLIPS: Readonly<Record<ProfessorClip, ProfessorClipLook>> = {
  hello,
  idle,
  pocket,
  yawn,
  'to-bed': toBed,
  'wake-up': wakeUp,
};

export const showsTheBed = (clip: ProfessorClip | undefined): boolean => clip === 'to-bed' || clip === 'wake-up';

interface ClipBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const clipBoxOf = (clips: readonly ProfessorClip[]): ClipBox => {
  const reaches = clips.flatMap((clip) => {
    const { pixelsPerPoint, cells } = PROFESSOR_CLIPS[clip];
    return cells.map((cell) => ({
      left: cell.left,
      top: cell.top,
      right: cell.left + cell.width / pixelsPerPoint,
      bottom: cell.top + cell.height / pixelsPerPoint,
    }));
  });
  const left = Math.floor(Math.min(...reaches.map((reach) => reach.left)));
  const top = Math.floor(Math.min(...reaches.map((reach) => reach.top)));
  return {
    left,
    top,
    width: Math.ceil(Math.max(...reaches.map(({ right }) => right))) - left,
    height: Math.ceil(Math.max(...reaches.map(({ bottom }) => bottom))) - top,
  };
};

export const NECK = { x: 320 / PICTURE.width, y: 372 / PICTURE.height } as const;
