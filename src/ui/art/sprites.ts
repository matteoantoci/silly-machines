import { lookOf } from '../look/look';
import { contextOf, createCanvas } from './canvas';

export interface Sprites {
  readonly picture: (name: string) => HTMLImageElement;
  readonly sprite: (name: string, height: number) => HTMLCanvasElement;
  readonly fit: (pixelsPerPoint: number) => void;
  readonly clear: () => void;
}

const shrink = (image: HTMLImageElement, height: number): HTMLCanvasElement => {
  const { naturalWidth, naturalHeight } = image;
  let source: HTMLImageElement | HTMLCanvasElement = image;
  let current = naturalHeight;
  do {
    current = Math.max(height, Math.ceil(current / 2));
    const half = createCanvas(Math.round((naturalWidth * current) / naturalHeight), current);
    const context = contextOf(half);
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, half.width, half.height);
    source = half;
  } while (current > height);
  return source;
};

export const createSprites = (images: ReadonlyMap<string, HTMLImageElement>): Sprites => {
  const byName = Object.fromEntries(images);
  const known = new Map<string, HTMLCanvasElement>();
  let scale = 1;

  const picture = (name: string): HTMLImageElement => lookOf(byName, name);
  const make = (name: string, height: number): HTMLCanvasElement => {
    const image = picture(name);
    return shrink(image, Math.min(image.naturalHeight, Math.ceil(height * scale)));
  };
  return {
    picture,
    sprite: (name, height) => {
      const key = `${name} ${height}`;
      const sprite = known.get(key) ?? make(name, height);
      known.set(key, sprite);
      return sprite;
    },
    fit: (pixelsPerPoint) => {
      scale = pixelsPerPoint;
      known.clear();
    },
    clear: () => known.clear(),
  };
};
