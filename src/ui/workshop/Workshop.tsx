import { createSignal, For, onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { PLACES } from '../look/places';
import { doorAt } from '../look/workshop';
import { ParentEntry } from '../parent/ParentEntry';
import { Points } from '../stage/Points';
import { Room } from './Room';
import type { Place, Point } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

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
  const [focus, setFocus] = createSignal<Point>(doorAt(0));
  const watch = (touch: PointerEvent): void => {
    setFocus(props.stage.pointOf(touch));
  };
  return (
    <div class="workshop" onPointerDown={watch} onPointerMove={watch}>
      <Points stage={props.stage}>
        <Room focus={focus()} />
        <div class="doors">
          <For each={props.places}>
            {(place) => (
              <button type="button" class="door" data-place={place} onPointerDown={() => props.onOpen(place)}>
                <img src={lookOf(PICTURE_FILES, lookOf(PLACES, place).door)} alt="" decoding="sync" draggable="false" />
              </button>
            )}
          </For>
        </div>
      </Points>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
