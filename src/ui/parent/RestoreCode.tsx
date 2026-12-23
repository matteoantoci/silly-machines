import { createSignal, Show } from 'solid-js';
import { inBackground } from '../../background';
import { LEVELS } from '../../model/levels';
import { readSaveCode } from '../../model/save-code';
import type { Progress } from '../../model/progress';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

const finishedLevels = ({ finished }: Progress): string =>
  `${finished.length} finished ${finished.length === 1 ? 'level' : 'levels'}`;

interface QuestionProps {
  readonly inTheCode: Progress;
  readonly onThisPhone: Progress;
  readonly onReplace: () => void;
  readonly onKeep: () => void;
}

const Question = (props: QuestionProps): JSX.Element => (
  <div class="code-question">
    <p>
      <strong>
        The code has {finishedLevels(props.inTheCode)}. This phone has {finishedLevels(props.onThisPhone)}. Replace the
        progress on this phone?
      </strong>
    </p>
    <button type="button" class="strong code-replace" onClick={() => props.onReplace()}>
      Replace the progress
    </button>
    <button type="button" class="code-keep" onClick={() => props.onKeep()}>
      Keep the progress
    </button>
  </div>
);

interface PasteBoxProps {
  readonly text: string;
  readonly onText: (text: string) => void;
}

const PasteBox = (props: PasteBoxProps): JSX.Element => (
  <textarea
    class="parent-code"
    rows="4"
    value={props.text}
    aria-label="Save code to restore"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    onInput={(event) => props.onText(event.currentTarget.value)}
  />
);

export const RestoreCode = (props: ParentTools): JSX.Element => {
  const [text, setText] = createSignal('');
  const [found, setFound] = createSignal<Progress | null>(null);
  const [note, setNote] = createSignal('');
  const paste = (pasted: string): void => {
    setText(pasted);
    setFound(null);
    setNote('');
  };
  const read = async (): Promise<void> => {
    const progress = await readSaveCode(text(), LEVELS);
    setFound(progress);
    setNote(progress ? '' : 'This is not a complete save code of Silly Machines. Nothing changed.');
  };
  const replace = (progress: Progress): void => {
    const isStored = props.progress.change(progress);
    paste('');
    setNote(
      isStored
        ? `The progress is restored: ${finishedLevels(progress)}.`
        : 'The progress is restored, but this phone could not store it. It is lost when the app closes.'
    );
  };
  return (
    <section class="restore-code">
      <h2>Restore a save code</h2>
      <p>Paste a save code. The game shows what it holds and asks before it replaces the progress on this phone.</p>
      <PasteBox text={text()} onText={paste} />
      <button type="button" class="code-read" disabled={text().trim() === ''} onClick={() => inBackground(read)}>
        Read the code
      </button>
      <Show when={found()} keyed>
        {(progress) => (
          <Question
            inTheCode={progress}
            onThisPhone={props.progress.now()}
            onReplace={() => replace(progress)}
            onKeep={() => paste('')}
          />
        )}
      </Show>
      <p role="status">{note()}</p>
    </section>
  );
};
