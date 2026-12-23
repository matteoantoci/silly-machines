import { createSignal } from 'solid-js';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { after } from './moments';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const WAKE_UP_SECONDS = 5;
const UP_AT = 2.6;

interface WakeUpProps {
  readonly stage: StageHandle;
  readonly onDone: () => void;
}

export const WakeUp = (props: WakeUpProps): JSX.Element => {
  const [isAsleep, setIsAsleep] = createSignal(true);
  after(UP_AT, () => setIsAsleep(false));
  after(WAKE_UP_SECONDS, () => props.onDone());
  return (
    <div class="workshop-wake-up">
      <DarkWorkshop stage={props.stage} light="rises" isAsleep={isAsleep()}>
        <Sign />
      </DarkWorkshop>
    </div>
  );
};
