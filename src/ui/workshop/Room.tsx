import { For, Show } from 'solid-js';
import { BED, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { Layer } from './Layer';
import { Professor } from './Professor';
import { SleepingHead } from './SleepingHead';
import type { Point } from '../../model/level';
import type { JSX } from '@solidjs/web';

interface RoomProps {
  readonly focus: Point;
  readonly view?: JSX.Element;
  readonly isLit?: boolean;
  readonly isAsleep?: boolean;
}

export const Room = (props: RoomProps): JSX.Element => (
  <>
    {props.view ?? <Layer name="window-view" look={WINDOW_VIEW} />}
    <Layer name="room" look={ROOM} />
    <Show when={props.isLit ?? true}>
      <For each={LAMP_LIGHTS}>{(light) => <Layer name="lamp-light" look={light} />}</For>
    </Show>
    <Layer name="bed" look={BED} />
    <Show when={props.isAsleep} fallback={<Professor focus={props.focus} />}>
      <SleepingHead />
    </Show>
  </>
);
