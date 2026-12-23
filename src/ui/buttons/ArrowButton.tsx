import type { JSX } from '@solidjs/web';

interface ArrowButtonProps {
  readonly kind: 'back' | 'onward';
  readonly onPress: () => void;
}

export const ArrowButton = (props: ArrowButtonProps): JSX.Element => (
  <button type="button" class={`arrow ${props.kind}`} onPointerDown={() => props.onPress()}>
    <svg viewBox="-50 -50 100 100">
      <path d="M-24 0 H22 M2 -22 L24 0 L2 22" />
    </svg>
  </button>
);
