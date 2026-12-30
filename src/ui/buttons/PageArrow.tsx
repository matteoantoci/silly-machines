import type { JSX } from '@solidjs/web';

interface PageArrowProps {
  readonly side: 'left' | 'right';
  readonly pulses: boolean;
  readonly onPress: () => void;
}

export const PageArrow = (props: PageArrowProps): JSX.Element => (
  <button
    type="button"
    class={{ 'page-arrow': true, [props.side]: true, pulses: props.pulses }}
    onPointerDown={() => props.onPress()}
  >
    <svg viewBox="0 0 112 112">
      <path class="post" d="M56 60 V103" />
      <path class="edge" d="M14 37 H58 V19 L98 53 L58 87 V69 H14 Z" />
      <path class="board" d="M14 32 H58 V14 L98 48 L58 82 V64 H14 Z" />
      <path class="shine" d="M18 36 H52" />
    </svg>
  </button>
);
