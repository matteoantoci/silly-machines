import { For } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { CHARACTERS, type CharacterLook } from '../look/characters';
import { lookOf } from '../look/look';
import type { Character } from '../../model/level';
import type { JSX } from '@solidjs/web';

interface FaceProps {
  readonly character: Character;
  readonly size: number;
}

export const Face = (props: FaceProps): JSX.Element => {
  const look = (): CharacterLook => CHARACTERS[props.character];
  const width = (): number => props.size / look().face.size;
  const height = (): number => (width() * look().height) / look().width;
  const pupil = (): number => (2 * look().pupil.radius * width()) / look().width;
  return (
    <span class="face" style={{ width: `${props.size}px`, height: `${props.size}px` }}>
      <span
        class="whole"
        style={{
          left: `${props.size / 2 - look().face.x * width()}px`,
          top: `${props.size / 2 - look().face.y * height()}px`,
          width: `${width()}px`,
          height: `${height()}px`,
        }}
      >
        <img src={lookOf(PICTURE_FILES, look().picture)} alt="" draggable="false" />
        <For each={look().eyes}>
          {(eye) => (
            <i
              style={{
                left: `${eye.x * 100}%`,
                top: `${eye.y * 100}%`,
                width: `${pupil()}px`,
                height: `${pupil()}px`,
              }}
            />
          )}
        </For>
      </span>
    </span>
  );
};
