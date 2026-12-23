import { createMemo } from 'solid-js';
import { playScene } from '../scene';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { goodbyeAt, GOODBYE_CUES, GOODBYE_SECONDS } from './goodbye-motion';
import { Sky } from './Sky';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface GoodbyeProps {
  readonly stage: StageHandle;
  readonly places: readonly Place[];
  readonly onCue: (cue: Cue) => void;
  readonly onDone: () => void;
}

export const Goodbye = (props: GoodbyeProps): JSX.Element => {
  const { stage, places, onCue, onDone } = props;
  const time = playScene({ seconds: GOODBYE_SECONDS, cues: GOODBYE_CUES, onCue, onDone });
  const scene = createMemo(() => goodbyeAt(time()));
  return (
    <div class="workshop-goodbye">
      <DarkWorkshop
        stage={stage}
        places={places}
        pose={scene().pose}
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
