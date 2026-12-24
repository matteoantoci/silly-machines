import { CHARACTERS, type CharacterLook } from '../look/characters';
import { Figure } from './Figure';
import type { Character } from '../../model/level';
import type { EyesPose } from './eyes';
import type { JSX } from '@solidjs/web';

interface FaceProps {
  readonly character: Character;
  readonly size: number;
  readonly eyes: EyesPose;
}

export const Face = (props: FaceProps): JSX.Element => {
  const look = (): CharacterLook => CHARACTERS[props.character];
  const width = (): number => props.size / look().face.size;
  const height = (): number => (width() * look().height) / look().width;
  return (
    <span class="face" style={{ width: `${props.size}px`, height: `${props.size}px` }}>
      <span
        class="whole"
        style={{
          left: `${props.size / 2 - look().face.x * width()}px`,
          top: `${props.size / 2 - look().face.y * height()}px`,
        }}
      >
        <Figure look={look()} width={width()} eyes={props.eyes} />
      </span>
    </span>
  );
};
