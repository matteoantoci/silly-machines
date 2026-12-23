import { For } from 'solid-js';
import { BED, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { Layer } from './Layer';
import { Professor } from './Professor';
import type { Point } from '../../model/level';
import type { JSX } from '@solidjs/web';

export const Room = (props: { readonly focus: Point }): JSX.Element => (
  <>
    <Layer name="window-view" look={WINDOW_VIEW} />
    <Layer name="room" look={ROOM} />
    <For each={LAMP_LIGHTS}>{(light) => <Layer name="lamp-light" look={light} />}</For>
    <Layer name="bed" look={BED} />
    <Professor focus={props.focus} />
  </>
);
