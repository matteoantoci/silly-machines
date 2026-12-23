import type { Sprites } from '../../art/sprites';

type Context = CanvasRenderingContext2D;

export interface Brush {
  readonly c: Context;
  readonly sprites: Sprites;
}

type Style = Partial<
  Pick<Context, 'fillStyle' | 'globalAlpha' | 'imageSmoothingQuality' | 'lineJoin' | 'lineWidth' | 'strokeStyle'>
>;

interface Transform {
  readonly x?: number;
  readonly y?: number;
  readonly angle?: number;
  readonly scale?: readonly [number, number];
  readonly alpha?: number;
}

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly round: number;
}

export const CIRCLE = 2 * Math.PI;

export const clamp = (value: number): number => Math.min(1, Math.max(0, value));

export const style = (c: Context, styles: Style): void => {
  Object.assign(c, styles);
};

export const within = (
  { c }: Brush,
  { x = 0, y = 0, angle = 0, scale = [1, 1], alpha = 1 }: Transform,
  draw: () => void
): void => {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(...scale);
  style(c, { globalAlpha: c.globalAlpha * alpha });
  draw();
  c.restore();
};

export const disc = ({ c }: Brush, { x, y, radius }: { x: number; y: number; radius: number }): void => {
  c.beginPath();
  c.arc(x, y, radius, 0, CIRCLE);
};

export const fillDisc = (brush: Brush, circle: Parameters<typeof disc>[1], fillStyle: Style['fillStyle']): void => {
  disc(brush, circle);
  style(brush.c, fillStyle === undefined ? {} : { fillStyle });
  brush.c.fill();
};

export const box = ({ c }: Brush, { x, y, width, height, round }: Box): void => {
  c.beginPath();
  c.roundRect(x, y, width, height, round);
};

export const fillBox = (brush: Brush, area: Box, fillStyle: string): void => {
  box(brush, area);
  style(brush.c, { fillStyle });
  brush.c.fill();
};

export const line = ({ c }: Brush, points: readonly (readonly [number, number])[], styles: Style): void => {
  style(c, styles);
  c.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.stroke();
};

export const stand = (
  { c, sprites }: Brush,
  { picture, width, height }: { picture: string; width: number; height: number },
  { x, y }: { x: number; y: number } = { x: 0, y: 0 }
): void => {
  c.drawImage(sprites.sprite(picture, height), x - width / 2, y - height, width, height);
};

export const shade = (
  { c }: Brush,
  { x, y, width }: { x: number; y: number; width: number },
  strength = 0.16
): void => {
  style(c, { fillStyle: `rgba(96,66,36,${strength})` });
  c.beginPath();
  c.ellipse(x, y, width / 2, width * 0.07 + 1.5, 0, 0, CIRCLE);
  c.fill();
};
