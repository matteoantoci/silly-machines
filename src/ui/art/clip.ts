import { contextOf, createCanvas } from './canvas';
import type { Cell } from '../look/clips';

export type Frames = readonly HTMLCanvasElement[];

export const cutClip = (sheet: HTMLImageElement, cells: readonly Cell[]): Frames =>
  cells.map(({ x, y, width, height }) => {
    const frame = createCanvas(width, height);
    contextOf(frame).drawImage(sheet, x, y, width, height, 0, 0, width, height);
    return frame;
  });

export const warmUp = (context: CanvasRenderingContext2D, frames: Frames): void => {
  for (const frame of frames) {
    context.drawImage(frame, 0, 0);
  }
};

export const releaseFrames = (frames: Frames): void => {
  for (const frame of frames) {
    frame.width = 0;
  }
};
