import { For } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { PROFESSOR } from '../look/professor';
import { eyesFromTheFoot, lookFrom } from '../look/pupils';
import { PROFESSOR_FOOT } from '../look/workshop';
import type { Point } from '../../model/level';
import type { JSX } from '@solidjs/web';

const { width, height, arm, pupil } = PROFESSOR;

const EYES = eyesFromTheFoot(PROFESSOR);

const share = (part: number): string => `${part * 100}%`;

export const Professor = (props: { readonly focus: Point }): JSX.Element => {
  const pupilOf = (eye: Point): Point =>
    lookFrom(PROFESSOR, eye, { x: props.focus.x - PROFESSOR_FOOT.x, y: props.focus.y - PROFESSOR_FOOT.y });
  return (
    <div
      class="professor"
      style={{
        left: `${PROFESSOR_FOOT.x - width / 2}px`,
        top: `${PROFESSOR_FOOT.y - height}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      <img class="body" src={lookOf(PICTURE_FILES, PROFESSOR.picture)} alt="" decoding="sync" />
      <img
        class="arm"
        src={lookOf(PICTURE_FILES, arm.picture)}
        alt=""
        decoding="sync"
        style={{ left: share(arm.left), top: share(arm.top), width: share(arm.width), height: share(arm.height) }}
      />
      <For each={EYES}>
        {(eye) => (
          <i
            style={{
              left: `${eye.x + width / 2 - pupil.radius}px`,
              top: `${eye.y + height - pupil.radius}px`,
              width: `${2 * pupil.radius}px`,
              height: `${2 * pupil.radius}px`,
              transform: `translate(${pupilOf(eye).x}px, ${pupilOf(eye).y}px)`,
            }}
          />
        )}
      </For>
    </div>
  );
};
