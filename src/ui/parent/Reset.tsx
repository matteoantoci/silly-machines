import { createSignal } from 'solid-js';
import { FRESH_PROGRESS } from '../../model/progress';
import { holdElement } from '../hold';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

const HOLD = 8000;

export const Reset = (props: ParentTools): JSX.Element => {
  const [isDone, setIsDone] = createSignal(false);
  const button = holdElement(HOLD, () => {
    props.progress.change(FRESH_PROGRESS);
    setIsDone(true);
  });
  return (
    <section>
      <h2>Reset</h2>
      <p>Deletes the finished levels and the parts in every level. The settings stay. You cannot undo this.</p>
      <button type="button" class={{ 'parent-reset': true, held: button.isHeld() }} {...button.touches}>
        <span>Hold for 8 seconds to delete the progress</span>
      </button>
      <p role="status">{isDone() ? 'The progress is deleted.' : ''}</p>
    </section>
  );
};
