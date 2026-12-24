import { ProfessorClip } from '../professor/ProfessorClip';
import { createTakes } from '../professor/takes';
import { ASLEEP_AT, goodbyeAt, GOODBYE_CUES, GOODBYE_SECONDS, TO_BED_AT } from './goodbye-motion';
import { playNight } from './play-night';
import type { PlayCue } from '../../model/cue';
import type { StageHandle } from '../stage/Stage';
import type { RoomView } from '../workshop/room-view';

interface GoodbyeProps {
  readonly stage: StageHandle;
  readonly onCue: PlayCue;
  readonly onDone: () => void;
}

export const createGoodbye = ({ stage, onCue, onDone }: GoodbyeProps): RoomView => {
  const takes = createTakes([
    { clip: 'yawn', at: 0, until: TO_BED_AT },
    { clip: 'to-bed', at: TO_BED_AT, until: ASLEEP_AT },
  ]);
  const { scene, picture } = playNight({
    takes,
    sceneAt: goodbyeAt,
    seconds: GOODBYE_SECONDS,
    cues: GOODBYE_CUES,
    onCue,
    onDone,
  });
  return {
    name: 'workshop-goodbye',
    pose: () => scene().pose,
    breath: () => scene().breath,
    picture,
    clip: <ProfessorClip clips={['yawn', 'to-bed']} picture={picture()} stage={stage} />,
    lamps: () => scene().lamps,
    skies: () => (scene().isNight ? ['sunset', 'night'] : ['sunset']),
  };
};
