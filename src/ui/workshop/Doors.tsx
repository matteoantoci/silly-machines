import { For } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { PLACES } from '../look/places';
import type { Place } from '../../model/level';
import type { JSX } from '@solidjs/web';

export const DoorPicture = (props: { readonly place: Place }): JSX.Element => (
  <img src={lookOf(PICTURE_FILES, lookOf(PLACES, props.place).door)} alt="" decoding="sync" draggable="false" />
);

interface ShutDoorsProps {
  readonly places: readonly Place[];
  readonly isShown: boolean;
}

export const ShutDoors = (props: ShutDoorsProps): JSX.Element => (
  <div class={{ doors: true, away: !props.isShown }}>
    <For each={props.places}>
      {(place) => (
        <div class="shut-door">
          <DoorPicture place={place} />
        </div>
      )}
    </For>
  </div>
);
