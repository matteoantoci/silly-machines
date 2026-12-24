import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { ROOM } from '../look/workshop';
import type { View } from '../stage/fit';
import type { JSX } from '@solidjs/web';

const ROOM_WITH_A_CLEAR_WINDOW = `url("${lookOf(PICTURE_FILES, ROOM.picture)}")`;
const BAR = 'linear-gradient(#000, #000)';
const OVERLAP = 1;

const maskOn = ({ left, top, scale }: View): JSX.CSSProperties => {
  const [barWidth, barHeight] = [left + OVERLAP, top + OVERLAP];
  return {
    'mask-image': [ROOM_WITH_A_CLEAR_WINDOW, BAR, BAR, BAR, BAR].join(', '),
    'mask-position': `${left}px ${top}px, left, right, top, bottom`,
    'mask-size': [
      `${ROOM.width * scale}px ${ROOM.height * scale}px`,
      `${barWidth}px 100%`,
      `${barWidth}px 100%`,
      `100% ${barHeight}px`,
      `100% ${barHeight}px`,
    ].join(', '),
  };
};

interface DarknessProps {
  readonly name: 'moonlight' | 'first-light';
  readonly view: View;
  readonly share: number;
}

export const Darkness = (props: DarknessProps): JSX.Element => (
  <div class={`darkness ${props.name}`} style={{ ...maskOn(props.view), opacity: props.share }} />
);
