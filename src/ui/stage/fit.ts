import { STAGE } from '../../model/stage';
import type { Point } from '../../model/level';

export interface View {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
  readonly left: number;
  readonly top: number;
  readonly isTurned: boolean;
}

export const fitStage = (screenWidth: number, screenHeight: number): View => {
  const isTurned = screenHeight > screenWidth;
  const width = Math.max(screenWidth, screenHeight);
  const height = Math.min(screenWidth, screenHeight);
  const scale = Math.min(width / STAGE.width, height / STAGE.height);
  return {
    width,
    height,
    scale,
    left: (width - STAGE.width * scale) / 2,
    top: (height - STAGE.height * scale) / 2,
    isTurned,
  };
};

const turnBack = ({ isTurned, height }: View, { x, y }: Point): Point =>
  isTurned ? { x: y, y: height - x } : { x, y };

export const toStage = (view: View, touch: Point): Point => {
  const { x, y } = turnBack(view, touch);
  return { x: (x - view.left) / view.scale, y: (y - view.top) / view.scale };
};
