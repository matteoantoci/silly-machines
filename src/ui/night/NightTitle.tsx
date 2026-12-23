import { onSettled, Show } from 'solid-js';
import { openUpdateWindow } from '../../shell/update';
import { ParentEntry } from '../parent/ParentEntry';
import { DarkWorkshop } from './DarkWorkshop';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface NightTitleProps {
  readonly stage: StageHandle;
  readonly fadesIn: boolean;
  readonly isReadyToWake: boolean;
  readonly onWake: () => void;
  readonly onParent: () => void;
}

export const NightTitle = (props: NightTitleProps): JSX.Element => {
  onSettled(openUpdateWindow);
  const light = (): 'dawn' | 'fades-in' | 'night' => {
    if (props.isReadyToWake) {
      return 'dawn';
    }
    return props.fadesIn ? 'fades-in' : 'night';
  };
  return (
    <div class={{ 'night-title': true, ready: props.isReadyToWake }}>
      <DarkWorkshop stage={props.stage} light={light()} isAsleep>
        <Show when={props.isReadyToWake}>
          <button type="button" class="wake" onPointerDown={() => props.onWake()} />
        </Show>
      </DarkWorkshop>
      <ParentEntry stage={props.stage} onPass={props.onParent} />
    </div>
  );
};
