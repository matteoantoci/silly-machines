import { createSignal, Show } from 'solid-js';
import { holdElement } from '../hold';
import { Points } from '../stage/Points';
import { ParentCheck } from './ParentCheck';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const HOLD = 3000;

interface ParentEntryProps {
  readonly stage: StageHandle;
  readonly onPass: () => void;
}

export const ParentEntry = (props: ParentEntryProps): JSX.Element => {
  const [isAsking, setIsAsking] = createSignal(false);
  const sign = holdElement(HOLD, () => setIsAsking(true));
  return (
    <>
      <Points stage={props.stage}>
        <div class="sign" {...sign.touches}>
          Silly Machines
        </div>
      </Points>
      <Show when={isAsking()}>
        <ParentCheck onPass={props.onPass} onClose={() => setIsAsking(false)} />
      </Show>
    </>
  );
};
