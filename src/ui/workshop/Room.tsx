import { For, Show } from 'solid-js';
import { BED, BLANKET, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { Professor } from '../professor/Professor';
import { Layer } from './Layer';
import type { ProfessorPose } from '../professor/pose';
import type { JSX } from '@solidjs/web';

type Lamps = readonly [boolean, boolean];

const BOTH_ON: Lamps = [true, true];

interface RoomProps {
  readonly pose: ProfessorPose;
  readonly sky?: JSX.Element;
  readonly lamps?: Lamps;
  readonly children?: JSX.Element;
}

export const Room = (props: RoomProps): JSX.Element => (
  <>
    <Layer name="window-view" look={WINDOW_VIEW} />
    {props.sky}
    <Layer name="room" look={ROOM} />
    <For each={LAMP_LIGHTS}>
      {(light, index) => (
        <Layer name={(props.lamps ?? BOTH_ON)[index()] === true ? 'lamp-light' : 'lamp-light off'} look={light} />
      )}
    </For>
    {props.children}
    <Layer name="bed" look={BED} />
    <Professor pose={props.pose} />
    <Show when={props.pose.tuck > 0}>
      <div class="blanket-bump" style={{ transform: `scaleY(${1 - props.pose.squash})` }}>
        <Layer name="blanket" look={BLANKET} />
      </div>
    </Show>
  </>
);
