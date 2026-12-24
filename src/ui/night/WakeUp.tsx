import { showsTheBed } from '../look/professor';
import { ActingProfessor } from '../professor/ActingProfessor';
import { createTakes } from '../professor/takes';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { playNight } from './play-night';
import { Sky } from './Sky';
import { SleepyProfessor } from './SleepyProfessor';
import { WAKE_UP_CUES, WAKE_UP_SECONDS, WAKES_AT, wakeUpAt } from './wake-up-motion';
import type { PlayCue } from '../../model/cue';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const CLIPS = ['wake-up'] as const;

interface WakeUpProps {
  readonly stage: StageHandle;
  readonly places: readonly PlaceProgress[];
  readonly onCue: PlayCue;
  readonly onDone: () => void;
}

export const WakeUp = (props: WakeUpProps): JSX.Element => {
  const { stage, places, onCue, onDone } = props;
  const takes = createTakes([{ clip: 'wake-up', at: WAKES_AT, until: Infinity }]);
  const { scene, picture } = playNight({
    takes,
    sceneAt: wakeUpAt,
    seconds: WAKE_UP_SECONDS,
    cues: WAKE_UP_CUES,
    onCue,
    onDone,
  });
  return (
    <div class="workshop-wake-up">
      <DarkWorkshop
        stage={stage}
        places={places}
        professor={
          <ActingProfessor clips={CLIPS} picture={picture()} stage={stage}>
            <SleepyProfessor pose={scene().pose} breath={scene().breath} />
          </ActingProfessor>
        }
        isBedInTheClip={showsTheBed(picture()?.clip)}
        lamps={scene().lamps}
        isDawn
        sky={<Sky name="dawn" isShown={scene().isNight} />}
      >
        <Sign />
      </DarkWorkshop>
    </div>
  );
};
