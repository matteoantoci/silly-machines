import { onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { ParentEntry } from '../parent/ParentEntry';
import { WORKSHOP_CLIPS } from '../professor/acting';
import { ActingProfessor } from '../professor/ActingProfessor';
import { createActor } from '../professor/actor';
import { STANDING } from '../professor/pose';
import { Professor } from '../professor/Professor';
import { Points } from '../stage/Points';
import { createDoorKeeper, InvitingDoors } from './InvitingDoors';
import { Room } from './Room';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface WorkshopProps {
  readonly places: readonly PlaceProgress[];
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
  const professor = createActor();
  const keeper = createDoorKeeper({ professor, onOpen: props.onOpen, onCue: props.onCue });
  const answer = (touch: PointerEvent): void => {
    if (!isForTheParent(touch)) {
      keeper.knock();
    }
  };
  return (
    <div class="workshop" onPointerDown={answer}>
      <Points stage={props.stage}>
        <Room
          professor={
            <ActingProfessor clips={WORKSHOP_CLIPS} picture={professor.picture()} stage={props.stage}>
              <Professor pose={STANDING} />
            </ActingProfessor>
          }
        >
          <InvitingDoors places={props.places} keeper={keeper} />
        </Room>
      </Points>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
