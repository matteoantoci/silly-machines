import type { Point } from '../../model/level';

export interface EyesLook {
  readonly width: number;
  readonly height: number;
  readonly eyes: readonly Point[];
  readonly pupil: { readonly radius: number; readonly reach: number };
}

export const eyesFromTheFoot = ({ eyes, width, height }: EyesLook): readonly Point[] =>
  eyes.map(({ x, y }) => ({ x: (x - 0.5) * width, y: (y - 1) * height }));

export const lookFrom = ({ pupil }: EyesLook, eye: Point, focus: Point | null): Point => {
  const right = (focus?.x ?? eye.x) - eye.x;
  const down = (focus?.y ?? eye.y) - eye.y;
  const reach = pupil.reach / (Math.hypot(right, down) || 1);
  return { x: right * reach, y: down * reach * 0.8 };
};

export interface LidLook {
  readonly width: number;
  readonly height: number;
  readonly colour: string;
  readonly edge: string;
}
