import { createEffect, createSignal, onSettled } from 'solid-js';
import { isTouch } from '../../model/touch';
import { contextOf, resizeToView, sharpness, useStage } from '../art/canvas';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { ROOM } from '../look/workshop';
import { STANDING } from '../professor/pose';
import { Professor } from '../professor/Professor';
import { createTakes } from '../professor/takes';
import { startScene } from '../scene';
import { Points } from '../stage/Points';
import { drawProfessor, drawShow } from './draw';
import { createPictures } from './pictures';
import { createPowerLine } from './power';
import { showCues, showSeconds } from './show';
import { PART_SCALE } from './spot';
import type { Cue } from '../../model/cue';
import type { Part } from '../../model/parts';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

interface NewPartScreenProps {
  readonly part: Part;
  readonly stage: StageHandle;
  readonly onCue: (cue: Cue) => void;
  readonly onDone: () => void;
}

const playShow = (canvas: HTMLCanvasElement, { stage, part, onCue, onDone }: NewPartScreenProps): Accessor<boolean> => {
  const context = contextOf(canvas);
  const pixelsPerPoint = (): number => stage.view().scale * sharpness() * PART_SCALE;
  const takes = createTakes([{ clip: 'pocket', at: 0, until: Infinity }]);
  const pictures = createPictures(part, pixelsPerPoint);
  const wire = createPowerLine(part);
  const pauses = [...takes.pauses, { at: 0, isOver: () => !pictures.isLoading() }];
  const [isActing, setIsActing] = createSignal(false);
  createEffect(stage.view, (view) => {
    resizeToView(canvas, view, sharpness());
    pictures.sprites()?.fit(pixelsPerPoint());
  });
  const draw = (t: number): void => {
    const picture = takes.play(t);
    const sprites = pictures.sprites();
    setIsActing(picture !== null);
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    useStage(context, stage.view(), sharpness());
    context.imageSmoothingQuality = 'high';
    if (picture) {
      drawProfessor(context, picture);
    }
    if (sprites) {
      drawShow({ c: context, sprites }, part, { t, isActing: picture !== null, wire });
    }
  };
  onSettled(() => startScene({ seconds: showSeconds(part), pauses, cues: showCues(part), onCue, onDone }, draw));
  return isActing;
};

export const NewPartScreen = (props: NewPartScreenProps): JSX.Element => {
  const { stage, part, onDone } = props;
  const canvas = document.createElement('canvas');
  canvas.className = 'show';
  const isActing = playShow(canvas, props);
  const skip = (touch: PointerEvent): void => {
    if (isTouch(stage.pointOf(touch))) {
      onDone();
    }
  };
  return (
    <div class="new-part" data-part={part} data-clip={isActing() ? 'pocket' : ''} onPointerDown={skip}>
      <Points stage={stage}>
        <img class="near-the-professor" src={lookOf(PICTURE_FILES, ROOM.picture)} alt="" decoding="sync" />
        <div class="professor-shadow" />
        <div class="still-professor" style={{ visibility: isActing() ? 'hidden' : 'visible' }}>
          <Professor pose={STANDING} />
        </div>
      </Points>
      {canvas}
    </div>
  );
};
