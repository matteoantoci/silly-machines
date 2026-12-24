import { createSignal, onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { doorAt, PROFESSOR_FOOT } from '../look/workshop';
import { ParentEntry } from '../parent/ParentEntry';
import { STANDING, type ProfessorPose } from '../professor/pose';
import { Points } from '../stage/Points';
import { createDoorKeeper, InvitingDoors } from './InvitingDoors';
import { Room } from './Room';
import type { Cue } from '../../model/cue';
import type { Place, Point } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface WorkshopProps {
  readonly places: readonly Place[];
  readonly stage: StageHandle;
  readonly onOpen: (place: Place) => void;
  readonly onCue: (cue: Cue) => void;
  readonly onParent: () => void;
  readonly onShown: (isShown: boolean) => void;
}

const isForTheParent = ({ target }: PointerEvent): boolean =>
  target instanceof Element && target.closest('.parent-check') !== null;

export const Workshop = (props: WorkshopProps): JSX.Element => {
  onSettled(openUpdateWindow);
  onSettled(() => {
    props.onShown(true);
    return () => props.onShown(false);
  });
  const [focus, setFocus] = createSignal<Point>(doorAt(0, props.places.length));
  const keeper = createDoorKeeper({ onOpen: props.onOpen, onCue: props.onCue });
  const watch = (touch: PointerEvent): void => {
    setFocus(props.stage.pointOf(touch));
  };
  const answer = (touch: PointerEvent): void => {
    if (!isForTheParent(touch)) {
      watch(touch);
      keeper.knock();
    }
  };
  const pose = (): ProfessorPose => ({
    ...STANDING,
    focus: { x: focus().x - PROFESSOR_FOOT.x, y: focus().y - PROFESSOR_FOOT.y },
  });
  return (
    <div class="workshop" onPointerDown={answer} onPointerMove={watch}>
      <Points stage={props.stage}>
        <Room pose={pose()} />
        <InvitingDoors places={props.places} keeper={keeper} />
      </Points>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
