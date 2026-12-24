import { ProfessorClip } from '../professor/ProfessorClip';
import { createTakes } from '../professor/takes';
import { playNight } from './play-night';
import { WAKE_UP_CUES, WAKE_UP_SECONDS, WAKES_AT, wakeUpAt } from './wake-up-motion';
import type { PlayCue } from '../../model/cue';
import type { StageHandle } from '../stage/Stage';
import type { RoomView } from '../workshop/room-view';

interface WakeUpProps {
  readonly stage: StageHandle;
  readonly onCue: PlayCue;
  readonly onDone: () => void;
}

export const createWakeUp = ({ stage, onCue, onDone }: WakeUpProps): RoomView => {
  const takes = createTakes([{ clip: 'wake-up', at: WAKES_AT, until: Infinity }]);
  const { scene, picture } = playNight({
    takes,
    sceneAt: wakeUpAt,
    seconds: WAKE_UP_SECONDS,
    cues: WAKE_UP_CUES,
    onCue,
    onDone,
  });
  return {
    name: 'workshop-wake-up',
    pose: () => scene().pose,
    breath: () => scene().breath,
    picture,
    clip: <ProfessorClip clips={['wake-up']} picture={picture()} stage={stage} />,
    lamps: () => scene().lamps,
    skies: () => (scene().isNight ? ['dawn'] : []),
    isDawn: () => true,
  };
};
