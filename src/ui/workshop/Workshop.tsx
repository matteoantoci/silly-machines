import { onSettled } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { ParentEntry } from '../parent/ParentEntry';
import { WORKSHOP_CLIPS } from '../professor/acting';
import { createActor } from '../professor/actor';
import { STANDING } from '../professor/pose';
import { ProfessorClip } from '../professor/ProfessorClip';
import { createDoorKeeper } from './door-keeper';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { RoomView } from './room-view';

interface WorkshopProps {
  readonly stage: StageHandle;
  readonly onOpen: (place: Place) => void;
  readonly onCue: (cue: Cue) => void;
  readonly onParent: () => void;
  readonly onShown: (isShown: boolean) => void;
}

const isForTheParent = ({ target }: PointerEvent): boolean =>
  target instanceof Element && target.closest('.parent-check') !== null;

export const createWorkshop = ({ stage, onOpen, onCue, onParent, onShown }: WorkshopProps): RoomView => {
  onSettled(openUpdateWindow);
  onSettled(() => {
    onShown(true);
    return () => onShown(false);
  });
  const professor = createActor();
  const keeper = createDoorKeeper({ professor, onOpen, onCue });
  return {
    name: 'workshop',
    pose: () => STANDING,
    picture: professor.picture,
    clip: <ProfessorClip clips={WORKSHOP_CLIPS} picture={professor.picture()} stage={stage} />,
    keeper,
    parentEntry: <ParentEntry stage={stage} onPass={onParent} />,
    onTouch: (touch) => {
      if (!isForTheParent(touch)) {
        keeper.knock();
      }
    },
  };
};
