import { createSignal, For, onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { doorAt, PROFESSOR_FOOT } from '../look/workshop';
import { ParentEntry } from '../parent/ParentEntry';
import { STANDING, type ProfessorPose } from '../professor/pose';
import { Points } from '../stage/Points';
import { DoorPicture } from './Doors';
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
  const pose = (): ProfessorPose => ({
    ...STANDING,
    focus: { x: focus().x - PROFESSOR_FOOT.x, y: focus().y - PROFESSOR_FOOT.y },
  });
  return (
    <div class="workshop" onPointerDown={watch} onPointerMove={watch}>
      <Points stage={props.stage}>
        <Room pose={pose()} />
        <div class="doors">
          <For each={props.places}>
            {(place) => (
              <button type="button" class="door" data-place={place} onPointerDown={() => props.onOpen(place)}>
                <DoorPicture place={place} />
              </button>
            )}
          </For>
        </div>
      </Points>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
