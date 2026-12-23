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
