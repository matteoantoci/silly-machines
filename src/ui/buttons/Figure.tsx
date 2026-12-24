import { For } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import type { CharacterLook } from '../look/characters';
import type { EyesPose } from './eyes';
import type { JSX } from '@solidjs/web';

interface FigureProps {
  readonly look: CharacterLook;
  readonly width: number;
  readonly eyes: EyesPose;
}

export const Figure = (props: FigureProps): JSX.Element => {
  const scale = (): number => props.width / props.look.width;
  const pupil = (): number => 2 * props.look.pupil.radius * scale();
  const reach = (): number => props.look.pupil.reach * scale();
  return (
    <span class="figure" style={{ width: `${props.width}px`, height: `${props.look.height * scale()}px` }}>
      <img src={lookOf(PICTURE_FILES, props.look.picture)} alt="" decoding="sync" draggable="false" />
      <For each={props.look.eyes}>
        {(eye) => (
          <span class="eye" style={{ left: `${eye.x * 100}%`, top: `${eye.y * 100}%` }}>
            <i
              style={{
                left: `${-pupil() / 2}px`,
                top: `${-pupil() / 2}px`,
                width: `${pupil()}px`,
                height: `${pupil()}px`,
                transform: `translate(${props.eyes.gaze.x * reach()}px, ${props.eyes.gaze.y * reach()}px)`,
              }}
            />
            <i
              class="lid"
              style={{
                left: `${-props.look.lid.width * scale()}px`,
                top: `${-props.look.lid.height * scale()}px`,
                width: `${2 * props.look.lid.width * scale()}px`,
                height: `${2 * props.look.lid.height * scale()}px`,
                'background-color': props.look.lid.colour,
                'box-shadow': `inset 0 ${-1.6 * scale()}px 0 ${props.look.lid.edge}`,
                transform: `scaleY(${props.eyes.lids})`,
              }}
            />
          </span>
        )}
      </For>
    </span>
  );
};
