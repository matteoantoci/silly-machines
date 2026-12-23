import { For, onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { Face } from '../buttons/Face';
import { lookOf } from '../look/look';
import { PLACES } from '../look/places';
import { ParentEntry } from '../parent/ParentEntry';
import { Points } from '../stage/Points';
import { Room } from './Room';
import type { Place } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const FACE_SIZE = 50;

interface WorkshopProps {
  readonly places: readonly Place[];
  readonly stage: StageHandle;
  readonly onOpen: (place: Place) => void;
  readonly onParent: () => void;
  readonly onShown: (isShown: boolean) => void;
}

export const Workshop = (props: WorkshopProps): JSX.Element => {
  onSettled(openUpdateWindow);
  onSettled(() => {
    props.onShown(true);
    return () => props.onShown(false);
  });
  return (
    <div class="workshop">
      <Points stage={props.stage}>
        <Room />
        <div class="doors">
          <For each={props.places}>
            {(place) => (
              <button
                type="button"
                class={`door ${place}`}
                data-place={place}
                onPointerDown={() => props.onOpen(place)}
              >
                <span class="leaf">
                  <Face character={lookOf(PLACES, place).doorCharacter} size={FACE_SIZE} />
                </span>
              </button>
            )}
          </For>
        </div>
      </Points>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
