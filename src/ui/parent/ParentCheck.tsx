import { createSignal, For } from 'solid-js';
import { isParentAnswer, parentProblem, type ParentProblem } from '../../model/parent';
import { newSeed } from '../../shell/seed';
import { waitForFirstTouch } from './first-touch';
import type { JSX } from '@solidjs/web';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const LONGEST_ANSWER = 2;

let last: ParentProblem | null = null;

const nextProblem = (): ParentProblem => {
  last = parentProblem(newSeed(), last);
  return last;
};

interface PadProps {
  readonly answer: string;
  readonly onAnswer: (answer: string) => void;
  readonly onSubmit: () => void;
}

const Pad = (props: PadProps): JSX.Element => {
  const type = (digit: string): void => {
    if (props.answer.length < LONGEST_ANSWER) {
      props.onAnswer(props.answer + digit);
    }
  };
  return (
    <div class="parent-pad">
      <For each={DIGITS}>
        {(digit) => (
          <button type="button" data-key={digit} onClick={() => type(digit)}>
            {digit}
          </button>
        )}
      </For>
      <button type="button" aria-label="Delete" onClick={() => props.onAnswer(props.answer.slice(0, -1))}>
        ⌫
      </button>
      <button type="button" data-key="0" onClick={() => type('0')}>
        0
      </button>
      <button type="button" class="strong" data-key="ok" disabled={props.answer === ''} onClick={props.onSubmit}>
        OK
      </button>
    </div>
  );
};

interface ParentCheckProps {
  readonly onPass: () => void;
  readonly onClose: () => void;
}

export const ParentCheck = (props: ParentCheckProps): JSX.Element => {
  const problem = nextProblem();
  const [answer, setAnswer] = createSignal('');
  const submit = (): void => (isParentAnswer(problem, Number(answer())) ? props.onPass() : props.onClose());
  return (
    <div ref={waitForFirstTouch} class="parent-check" role="dialog" aria-modal="true" aria-labelledby="parent-question">
      <div class="parent-question">
        <h2 id="parent-question">For grown-ups</h2>
        <p>Give the answer to open the parent area.</p>
        <p class="parent-problem">
          {problem.left} × {problem.right} = <output>{answer() === '' ? '?' : answer()}</output>
        </p>
        <button type="button" class="parent-cancel" onClick={() => props.onClose()}>
          Cancel
        </button>
      </div>
      <Pad answer={answer()} onAnswer={setAnswer} onSubmit={submit} />
    </div>
  );
};
