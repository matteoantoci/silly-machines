import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import type { LayerLook } from '../look/workshop';
import type { JSX } from '@solidjs/web';

interface LayerProps {
  readonly name: string;
  readonly look: LayerLook;
}

export const Layer = (props: LayerProps): JSX.Element => {
  const { picture, left, top, width, height } = props.look;
  return (
    <img
      class={`layer ${props.name}`}
      src={lookOf(PICTURE_FILES, picture)}
      alt=""
      decoding="sync"
      draggable="false"
      style={{ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }}
    />
  );
};
