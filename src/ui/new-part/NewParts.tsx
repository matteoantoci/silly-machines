import { createSignal, Show } from 'solid-js';
import { NewPartScreen } from './NewPartScreen';
import type { Cue } from '../../model/cue';
import type { Part } from '../../model/parts';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface NewPartsProps {
  readonly parts: readonly Part[];
  readonly stage: StageHandle;
  readonly onCue: (cue: Cue) => void;
  readonly onSeen: (part: Part) => void;
  readonly children: JSX.Element;
}

export const NewParts = (props: NewPartsProps): JSX.Element => {
  const { parts } = props;
  const [seen, setSeen] = createSignal(0);
  const finish = (part: Part): void => {
    props.onSeen(part);
    setSeen((count) => count + 1);
  };
  return (
    <Show when={parts[seen()]} keyed fallback={props.children}>
      {(part) => <NewPartScreen part={part} stage={props.stage} onCue={props.onCue} onDone={() => finish(part)} />}
    </Show>
  );
};
