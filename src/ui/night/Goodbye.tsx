import { createSignal } from 'solid-js';
import { Sign } from '../workshop/Sign';
import { DarkWorkshop } from './DarkWorkshop';
import { after } from './moments';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const GOODBYE_SECONDS = 7.6;
const IN_BED_AT = 5.4;

interface GoodbyeProps {
  readonly stage: StageHandle;
  readonly onDone: () => void;
}

export const Goodbye = (props: GoodbyeProps): JSX.Element => {
  const [isAsleep, setIsAsleep] = createSignal(false);
  after(IN_BED_AT, () => setIsAsleep(true));
  after(GOODBYE_SECONDS, () => props.onDone());
  return (
    <div class="workshop-goodbye">
      <DarkWorkshop stage={props.stage} light="falls" isAsleep={isAsleep()}>
        <Sign />
      </DarkWorkshop>
    </div>
  );
};
