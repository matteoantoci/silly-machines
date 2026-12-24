import { For } from 'solid-js';
import { BED, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { Layer } from './Layer';
import type { JSX } from '@solidjs/web';

type Lamps = readonly [boolean, boolean];

const BOTH_ON: Lamps = [true, true];

interface RoomProps {
  readonly professor: JSX.Element;
  readonly sky?: JSX.Element;
  readonly lamps?: Lamps;
  readonly isBedInTheClip?: boolean;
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
    <Layer name={props.isBedInTheClip === true ? 'bed in-the-clip' : 'bed'} look={BED} />
    {props.professor}
  </>
);
