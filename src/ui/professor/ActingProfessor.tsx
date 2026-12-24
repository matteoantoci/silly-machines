import { createEffect, createMemo } from 'solid-js';
import { contextOf, sharpness } from '../art/canvas';
import { CLIP_BOX } from '../look/professor';
import { PROFESSOR_FOOT } from '../look/workshop';
import { STANDING } from './pose';
import { Professor } from './Professor';
import type { StageHandle } from '../stage/Stage';
import type { Actor, Picture } from './actor';
import type { JSX } from '@solidjs/web';

const BOX = {
  left: PROFESSOR_FOOT.x + CLIP_BOX.left,
  top: PROFESSOR_FOOT.y + CLIP_BOX.top,
  width: CLIP_BOX.right - CLIP_BOX.left,
  height: CLIP_BOX.bottom - CLIP_BOX.top,
} as const;

const createClipCanvas = (): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.className = 'professor-clip';
  Object.assign(canvas.style, {
    left: `${BOX.left}px`,
    top: `${BOX.top}px`,
    width: `${BOX.width}px`,
    height: `${BOX.height}px`,
  });
  return canvas;
};

interface ActingProfessorProps {
  readonly actor: Actor;
  readonly stage: StageHandle;
}

export const ActingProfessor = (props: ActingProfessorProps): JSX.Element => {
  const { actor, stage } = props;
  const canvas = createClipCanvas();
  const context = contextOf(canvas);
  const draw = (picture: Picture | null): void => {
    canvas.dataset['clip'] = picture?.clip ?? '';
    context.clearRect(CLIP_BOX.left, CLIP_BOX.top, BOX.width, BOX.height);
    if (picture) {
      const { image, left, top, width, height } = picture;
      context.drawImage(image, left, top, width, height);
    }
  };
  const pixelsPerPoint = createMemo(() => stage.view().scale * sharpness());
  createEffect(pixelsPerPoint, (pixels) => {
    canvas.width = Math.round(BOX.width * pixels);
    canvas.height = Math.round(BOX.height * pixels);
    context.setTransform(pixels, 0, 0, pixels, -CLIP_BOX.left * pixels, -CLIP_BOX.top * pixels);
    context.imageSmoothingQuality = 'high';
  });
  createEffect(
    () => [actor.picture(), pixelsPerPoint()] as const,
    ([picture]) => draw(picture)
  );
  return (
    <>
      <div style={{ visibility: actor.picture() ? 'hidden' : 'visible' }}>
        <Professor pose={STANDING} />
      </div>
      {canvas}
    </>
  );
};
