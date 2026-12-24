import { showsTheBed } from '../look/professor';
import { ActingProfessor } from '../professor/ActingProfessor';
import { createTakes } from '../professor/takes';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { ASLEEP_AT, goodbyeAt, GOODBYE_CUES, GOODBYE_SECONDS, TO_BED_AT } from './goodbye-motion';
import { playNight } from './play-night';
import { Sky } from './Sky';
import { SleepyProfessor } from './SleepyProfessor';
import type { PlayCue } from '../../model/cue';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const CLIPS = ['yawn', 'to-bed'] as const;

interface GoodbyeProps {
  readonly stage: StageHandle;
  readonly places: readonly PlaceProgress[];
  readonly onCue: PlayCue;
  readonly onDone: () => void;
}

export const Goodbye = (props: GoodbyeProps): JSX.Element => {
  const { stage, places, onCue, onDone } = props;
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
  return (
    <div class="workshop-goodbye">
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
        isDawn={false}
        sky={
          <>
            <Sky name="sunset" isShown />
            <Sky name="night" isShown={scene().isNight} />
          </>
        }
      >
        <Sign />
      </DarkWorkshop>
    </div>
  );
};
