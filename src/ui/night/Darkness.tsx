import { WINDOW_PANES } from '../look/window-panes';
import type { View } from '../stage/fit';
import type { JSX } from '@solidjs/web';

const allButTheWindow = ({ width, height, left, top, scale }: View): string => {
  const panes = WINDOW_PANES.map(
    (corners) => `M${corners.map(([x, y]) => `${left + x * scale} ${top + y * scale}`).join('L')}Z`
  );
  return `path(evenodd, "M0 0H${width}V${height}H0Z${panes.join('')}")`;
};

interface DarknessProps {
  readonly name: 'moonlight' | 'first-light';
  readonly view: View;
  readonly share: number;
}

export const Darkness = (props: DarknessProps): JSX.Element => (
  <div class={`darkness ${props.name}`} style={{ 'clip-path': allButTheWindow(props.view), opacity: props.share }} />
);
