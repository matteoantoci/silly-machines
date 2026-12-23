import { createEffect, createMemo } from 'solid-js';
import { isTouch } from '../../model/touch';
import { loadSprites } from '../art';
import { contextOf, resizeToView, sharpness, useStage } from '../art/canvas';
import { PICTURE_FILES } from '../art/files';
import { startClock } from '../level/clock';
import { lookOf } from '../look/look';
import { PART_LOOKS } from '../look/parts';
import { PROFESSOR } from '../look/professor';
import { ROOM } from '../look/workshop';
import { Points } from '../stage/Points';
import { drawShow, PART_SCALE } from './draw';
import { showCues, showSeconds } from './show';
import type { Cue } from '../../model/cue';
import type { Part } from '../../model/parts';
import type { Sprites } from '../art/sprites';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface NewPartScreenProps {
  readonly part: Part;
  readonly stage: StageHandle;
  readonly onCue: (cue: Cue) => void;
  readonly onDone: () => void;
}

const picturesFor = (part: Part): readonly string[] => [
  PROFESSOR.picture,
  PROFESSOR.arm.picture,
  PART_LOOKS[part].picture,
];

const startShow = (canvas: HTMLCanvasElement, sprites: Sprites, props: NewPartScreenProps): (() => void) => {
  const { part, stage, onCue, onDone } = props;
  const context = contextOf(canvas);
  const cues = showCues(part);
  const end = showSeconds(part);
  let heardUntil = 0;
  const clock = startClock((now) => {
    const view = stage.view();
    const ratio = sharpness();
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    useStage(context, view, ratio);
    drawShow({ c: context, sprites }, part, Math.min(now, end));
    cues.filter(({ at }) => at > heardUntil && at <= now).forEach(onCue);
    heardUntil = now;
    if (now >= end) {
      clock.stop();
      onDone();
    }
  });
  return clock.stop;
};

export const NewPartScreen = (props: NewPartScreenProps): JSX.Element => {
  const canvas = document.createElement('canvas');
  canvas.className = 'show';
  const { stage, part } = props;
  const sprites = createMemo(() => loadSprites(picturesFor(part)));
  createEffect(
    () => [stage.view(), sprites()] as const,
    ([view, ready]) => {
      resizeToView(canvas, view, sharpness());
      ready.fit(view.scale * sharpness() * PART_SCALE);
    }
  );
  createEffect(sprites, {
    effect: (ready) => {
      const stop = startShow(canvas, ready, props);
      return () => {
        stop();
        ready.clear();
      };
    },
    error: reportError,
  });
  const skip = (touch: PointerEvent): void => {
    if (isTouch(stage.pointOf(touch))) {
      props.onDone();
    }
  };
  return (
    <div class="new-part" data-part={part} onPointerDown={skip}>
      <Points stage={stage}>
        <img class="near-the-professor" src={lookOf(PICTURE_FILES, ROOM.picture)} alt="" />
      </Points>
      {canvas}
    </div>
  );
};
