import { createMemo } from 'solid-js';
import { playScene } from '../scene';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { Sky } from './Sky';
import { WAKE_UP_CUES, WAKE_UP_SECONDS, wakeUpAt } from './wake-up-motion';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface WakeUpProps {
  readonly stage: StageHandle;
  readonly places: readonly Place[];
  readonly onCue: (cue: Cue) => void;
  readonly onDone: () => void;
}

export const WakeUp = (props: WakeUpProps): JSX.Element => {
  const { stage, places, onCue, onDone } = props;
  const time = playScene({ seconds: WAKE_UP_SECONDS, cues: WAKE_UP_CUES, onCue, onDone });
  const scene = createMemo(() => wakeUpAt(time()));
  return (
    <div class="workshop-wake-up">
      <DarkWorkshop
        stage={stage}
        places={places}
        pose={scene().pose}
        lamps={scene().lamps}
        isDawn
        sky={<Sky name="dawn" isShown={scene().isNight} />}
      >
        <Sign />
      </DarkWorkshop>
    </div>
  );
};
