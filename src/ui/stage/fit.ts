import { STAGE } from '../../model/stage';
import type { Point } from '../../model/level';

export interface View {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
  readonly left: number;
  readonly top: number;
}

export const fitStage = (width: number, height: number): View => {
  const scale = Math.min(width / STAGE.width, height / STAGE.height);
  return {
    width,
    height,
    scale,
    left: (width - STAGE.width * scale) / 2,
    top: (height - STAGE.height * scale) / 2,
  };
};

export const toStage = ({ scale, left, top }: View, { x, y }: Point): Point => ({
  x: (x - left) / scale,
  y: (y - top) / scale,
});
