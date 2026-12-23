import type { StageHandle } from './Stage';
import type { JSX } from '@solidjs/web';

interface PointsProps {
  readonly stage: StageHandle;
  readonly children: JSX.Element;
}

const transformOf = ({ left, top, scale }: ReturnType<StageHandle['view']>): string =>
  `translate(${left}px, ${top}px) scale(${scale})`;

export const Points = (props: PointsProps): JSX.Element => (
  <div class="points" style={{ transform: transformOf(props.stage.view()) }}>
    {props.children}
  </div>
);
