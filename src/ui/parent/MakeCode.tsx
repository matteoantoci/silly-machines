import { createSignal, Show } from 'solid-js';
import { inBackground } from '../../background';
import { saveCode } from '../../model/save-code';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

const selectAll = (box: HTMLTextAreaElement | undefined): void => {
  box?.focus();
  box?.setSelectionRange(0, box.value.length);
};

export const MakeCode = (props: ParentTools): JSX.Element => {
  const [code, setCode] = createSignal('');
  const [note, setNote] = createSignal('');
  let box: HTMLTextAreaElement | undefined;
  const make = async (): Promise<void> => {
    try {
      setCode(await saveCode(props.progress.now()));
      setNote('Keep this code in a note, or send it to the other phone.');
    } catch {
      setNote('The save code could not be made.');
    }
  };
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code());
      setNote('The code is copied.');
    } catch {
      selectAll(box);
      setNote('The copy did not work. The code is selected now: hold a finger on it and choose Copy.');
    }
  };
  return (
    <section class="make-code">
      <h2>Make a save code</h2>
      <p>The code holds the finished levels and the parts in every level. It does not hold the settings.</p>
      <button type="button" class="code-make" onClick={() => inBackground(make)}>
        Make a save code
      </button>
      <Show when={code() !== ''}>
        <textarea
          ref={(element) => {
            box = element;
          }}
          class="parent-code"
          readonly
          rows="4"
          value={code()}
          aria-label="Save code"
        />
        <button type="button" class="code-copy" onClick={() => inBackground(copy)}>
          Copy the code
        </button>
      </Show>
      <p role="status">{note()}</p>
    </section>
  );
};
