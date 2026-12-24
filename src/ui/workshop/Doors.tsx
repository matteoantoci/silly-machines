import { createMemo, For, Show } from 'solid-js';
import { doorAt } from '../look/workshop';
import { Door } from './Door';
import { doorPoseAt, INVITE_SECONDS, SHUT } from './door-motion';
import type { Place } from '../../model/level';
import type { PlaceProgress } from '../../model/level-buttons';
import type { DoorPlace } from '../look/workshop';
import type { DoorKeeper } from './door-keeper';
import type { DoorPose } from './door-motion';
import type { JSX } from '@solidjs/web';

const placeDoor = ({ x, y, width, height }: DoorPlace): JSX.CSSProperties => ({
  left: `${x - width / 2}px`,
  top: `${y - height / 2}px`,
  width: `${width}px`,
  height: `${height}px`,
});

const poseWith = (keeper: DoorKeeper | undefined, place: Place, share: number): DoorPose =>
  keeper
    ? doorPoseAt(keeper.now(), {
        invitedAt: keeper.invitesAt() + share * INVITE_SECONDS,
        knockedAt: keeper.knockedAt(),
        openedAt: keeper.openedAt(place),
      })
    : SHUT;

interface DoorsProps {
  readonly places: readonly PlaceProgress[];
  readonly isShown: boolean;
  readonly keeper: DoorKeeper | undefined;
}

export const Doors = (props: DoorsProps): JSX.Element => (
  <div class={{ doors: true, away: !props.isShown }}>
    <For each={props.places}>
      {({ place, isFinished }, index) => {
        const spot = (): DoorPlace => doorAt(index(), props.places.length);
        const pose = createMemo(() => poseWith(props.keeper, place, index() / props.places.length));
        return (
          <button
            type="button"
            class={{ 'door-spot': true, door: props.keeper !== undefined }}
            data-place={place}
            style={placeDoor(spot())}
            onPointerDown={() => props.keeper?.open(place)}
          >
            <Show when={props.keeper !== undefined}>
              <span class="light" />
            </Show>
            <Door place={place} isFinished={isFinished} width={spot().width} pose={pose()} />
          </button>
        );
      }}
    </For>
  </div>
);
