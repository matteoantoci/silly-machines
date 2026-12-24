import { createEffect, createMemo } from 'solid-js';
import { contextOf, sharpness } from '../art/canvas';
import { clipBoxOf, type ProfessorClip as ClipName } from '../look/professor';
import { PROFESSOR_FOOT } from '../look/workshop';
import type { StageHandle } from '../stage/Stage';
import type { Picture } from './clips';
import type { JSX } from '@solidjs/web';

type Box = ReturnType<typeof clipBoxOf>;

const createClipCanvas = ({ left, top, width, height }: Box): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.className = 'professor-clip';
  Object.assign(canvas.style, {
    left: `${PROFESSOR_FOOT.x + left}px`,
    top: `${PROFESSOR_FOOT.y + top}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
  return canvas;
};

interface ProfessorClipProps {
  readonly clips: readonly ClipName[];
  readonly picture: Picture | null;
  readonly stage: StageHandle;
}

export const ProfessorClip = (props: ProfessorClipProps): JSX.Element => {
  const { clips, stage } = props;
  const box = clipBoxOf(clips);
  const canvas = createClipCanvas(box);
  const context = contextOf(canvas);
  const draw = (picture: Picture | null): void => {
    canvas.dataset['clip'] = picture?.clip ?? '';
    context.clearRect(box.left, box.top, box.width, box.height);
    if (picture) {
      const { image, left, top, width, height } = picture;
      context.drawImage(image, left, top, width, height);
    }
  };
  const pixelsPerPoint = createMemo(() => stage.view().scale * sharpness());
  createEffect(pixelsPerPoint, (pixels) => {
    canvas.width = Math.round(box.width * pixels);
    canvas.height = Math.round(box.height * pixels);
    context.setTransform(pixels, 0, 0, pixels, -box.left * pixels, -box.top * pixels);
    context.imageSmoothingQuality = 'high';
  });
  createEffect(
    () => [props.picture, pixelsPerPoint()] as const,
    ([picture]) => draw(picture)
  );
  return canvas;
};
