import { For } from 'solid-js';
import { doorAt } from '../look/workshop';
import { Door } from './Door';
import { SHUT } from './door-motion';
import type { PlaceProgress } from '../../model/level-buttons';
import type { DoorPlace } from '../look/workshop';
import type { JSX } from '@solidjs/web';

export const placeDoor = ({ x, y, width, height }: DoorPlace): JSX.CSSProperties => ({
  left: `${x - width / 2}px`,
  top: `${y - height / 2}px`,
  width: `${width}px`,
  height: `${height}px`,
});

interface ShutDoorsProps {
  readonly places: readonly PlaceProgress[];
  readonly isShown: boolean;
}

export const ShutDoors = (props: ShutDoorsProps): JSX.Element => (
  <div class={{ doors: true, away: !props.isShown }}>
    <For each={props.places}>
      {({ place, isFinished }, index) => {
        const spot = (): DoorPlace => doorAt(index(), props.places.length);
        return (
          <div class="shut-door" style={placeDoor(spot())}>
            <Door place={place} isFinished={isFinished} width={spot().width} pose={SHUT} />
          </div>
        );
      }}
    </For>
  </div>
);
