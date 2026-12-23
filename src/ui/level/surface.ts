import { contextOf, createCanvas } from '../art/canvas';
import type { LevelState } from '../../model/level-state';
import type { Art } from '../art';
import type { View } from '../stage/fit';
import type { Painter } from './draw/scene';

const SHARPEST = 3;
const OPAQUE = { alpha: false } as const;

export interface Surface {
  readonly fit: (view: View) => void;
  readonly draw: (state: LevelState, now: number) => void;
  readonly release: () => void;
}

const useStage = (context: CanvasRenderingContext2D, { scale, left, top }: View, ratio: number): void => {
  context.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top * ratio);
  Object.assign(context, { lineCap: 'round' });
};

const resize = (surface: HTMLCanvasElement, { width, height }: View, ratio: number): void => {
  Object.assign(surface, { width: Math.round(width * ratio), height: Math.round(height * ratio) });
};

export const createSurface = (canvas: HTMLCanvasElement, { sprites, clip }: Art, painter: Painter): Surface => {
  const screen = contextOf(canvas, OPAQUE);
  const still = createCanvas(0, 0);
  const behind = contextOf(still, OPAQUE);
  const brush = { c: screen, sprites };
  const warmUp = (): void => {
    for (const frame of clip.frames) {
      screen.drawImage(frame, 0, 0);
    }
  };
  return {
    fit: (view) => {
      const ratio = Math.min(SHARPEST, window.devicePixelRatio);
      resize(canvas, view, ratio);
      resize(still, view, ratio);
      sprites.fit(view.scale * ratio);
      useStage(behind, view, ratio);
      painter.backdrop({ c: behind, sprites }, view);
      warmUp();
      useStage(screen, view, ratio);
    },
    draw: (state, now) => {
      screen.save();
      screen.resetTransform();
      screen.drawImage(still, 0, 0);
      screen.restore();
      painter.frame(brush, state, now);
    },
    release: () => {
      still.width = 0;
    },
  };
};
