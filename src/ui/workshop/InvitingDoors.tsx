import { createMemo, createSignal, For, onCleanup, onSettled } from 'solid-js';
import { startClock, type FrameClock } from '../level/clock';
import { doorAt, type DoorPlace } from '../look/workshop';
import { Door } from './Door';
import { doorPoseAt, firstInvitationAt, INVITE_SECONDS, OPEN_SECONDS } from './door-motion';
import { placeDoor } from './Doors';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { PlaceProgress } from '../../model/level-buttons';
import type { Actor } from '../professor/actor';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

const KNOCK: Cue = { at: 0, sound: 'thud', gain: 0.9 };
const OPENED: readonly Cue[] = [
  { at: 0, sound: 'pop' },
  { at: 0, sound: 'click' },
];

interface Helpers {
  readonly professor: Actor;
  readonly onOpen: (place: Place) => void;
  readonly onCue: (cue: Cue) => void;
}

export interface DoorKeeper {
  readonly now: Accessor<number>;
  readonly invitesAt: () => number;
  readonly knockedAt: () => number | null;
  readonly openedAt: (place: Place) => number | null;
  readonly knock: () => void;
  readonly open: (place: Place) => void;
}

export const createDoorKeeper = ({ professor, onOpen, onCue }: Helpers): DoorKeeper => {
  const [now, setNow] = createSignal(0);
  let clock: FrameClock | null = null;
  let knockedAt: number | null = null;
  let opened: { readonly place: Place; readonly at: number } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const time = (): number => clock?.now() ?? 0;
  onSettled(() => {
    clock = startClock((seconds) => {
      professor.play(seconds);
      setNow(seconds);
    });
    return clock.stop;
  });
  onCleanup(() => clearTimeout(timer));
  return {
    now,
    invitesAt: () => firstInvitationAt(professor.helloAt()),
    knockedAt: () => knockedAt,
    openedAt: (place) => (opened?.place === place ? opened.at : null),
    knock: () => {
      if (opened === null) {
        knockedAt = time();
        professor.point(knockedAt);
        onCue(KNOCK);
      }
    },
    open: (place) => {
      if (opened === null) {
        opened = { place, at: time() };
        OPENED.forEach(onCue);
        timer = setTimeout(onOpen, OPEN_SECONDS * 1000, place);
      }
    },
  };
};

interface InvitingDoorsProps {
  readonly places: readonly PlaceProgress[];
  readonly keeper: DoorKeeper;
}

export const InvitingDoors = (props: InvitingDoorsProps): JSX.Element => {
  const { now, invitesAt, knockedAt, openedAt, open } = props.keeper;
  return (
    <div class="doors">
      <For each={props.places}>
        {({ place, isFinished }, index) => {
          const spot = (): DoorPlace => doorAt(index(), props.places.length);
          const pose = createMemo(() =>
            doorPoseAt(now(), {
              invitedAt: invitesAt() + (index() * INVITE_SECONDS) / props.places.length,
              knockedAt: knockedAt(),
              openedAt: openedAt(place),
            })
          );
          return (
            <button
              type="button"
              class="door"
              data-place={place}
              style={placeDoor(spot())}
              onPointerDown={() => open(place)}
            >
              <span class="light" />
              <Door place={place} isFinished={isFinished} width={spot().width} pose={pose()} />
            </button>
          );
        }}
      </For>
    </div>
  );
};
