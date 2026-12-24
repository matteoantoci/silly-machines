import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import type { FlagLook } from '../look/places';
import type { JSX } from '@solidjs/web';

export const Flag = (props: { readonly look: FlagLook }): JSX.Element => (
  <div
    class="flag"
    style={{
      left: `${props.look.left}px`,
      top: `${props.look.top}px`,
      width: `${props.look.width}px`,
      height: `${props.look.height}px`,
    }}
  >
    <img
      src={lookOf(PICTURE_FILES, props.look.picture)}
      alt=""
      decoding="sync"
      style={{
        width: `${props.look.width * props.look.frames}px`,
        'animation-duration': `${props.look.seconds}s`,
        'animation-timing-function': `steps(${props.look.frames})`,
      }}
    />
  </div>
);
