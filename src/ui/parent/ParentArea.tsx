import { For, onSettled } from 'solid-js';
import { waitForFirstTouch } from './first-touch';
import { PARENT_SECTIONS, type ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

interface ParentAreaProps extends ParentTools {
  readonly startsAtLevels: boolean;
  readonly onDone: () => void;
}

export const ParentArea = (props: ParentAreaProps): JSX.Element => {
  let area: HTMLElement | undefined;
  onSettled(() => {
    if (props.startsAtLevels) {
      area?.querySelector('.any-level')?.scrollIntoView();
    }
  });
  const prepare = (element: HTMLElement): void => {
    area = element;
    waitForFirstTouch(element);
  };
  return (
    <main ref={prepare} class="parent-area">
      <header>
        <h1>Parent area</h1>
        <button type="button" class="strong parent-done" onClick={() => props.onDone()}>
          Done
        </button>
      </header>
      <For each={PARENT_SECTIONS}>{(Section) => <Section {...props} />}</For>
    </main>
  );
};
