import type { View } from '../stage/fit';

const SHARPEST = 3;

export const sharpness = (): number => Math.min(SHARPEST, window.devicePixelRatio);

export const resizeToView = (canvas: HTMLCanvasElement, { width, height }: View, ratio: number): void => {
  Object.assign(canvas, { width: Math.round(width * ratio), height: Math.round(height * ratio) });
};

export const useStage = (context: CanvasRenderingContext2D, { scale, left, top }: View, ratio: number): void => {
  context.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top * ratio);
  Object.assign(context, { lineCap: 'round' });
};

export const createCanvas = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

export const contextOf = (
  canvas: HTMLCanvasElement,
  settings: CanvasRenderingContext2DSettings = {}
): CanvasRenderingContext2D => {
  const context = canvas.getContext('2d', settings);
  if (!context) {
    throw new Error('This browser gives no 2D canvas.');
  }
  return context;
};
