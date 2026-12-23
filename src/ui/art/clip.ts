import { contextOf, createCanvas } from './canvas';
import type { ClipLook } from '../look/clips';

export const cutClip = (sheet: HTMLImageElement, { columns, count, cell }: ClipLook): readonly HTMLCanvasElement[] =>
  Array.from({ length: count }, (_, i) => {
    const { width, height } = cell;
    const frame = createCanvas(width, height);
    contextOf(frame).drawImage(
      sheet,
      (i % columns) * width,
      Math.floor(i / columns) * height,
      width,
      height,
      0,
      0,
      width,
      height
    );
    return frame;
  });
