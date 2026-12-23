import { For } from 'solid-js';
import type { HeldElement } from '../hold';
import type { JSX } from '@solidjs/web';

const Word = (props: { readonly letters: string }): JSX.Element => (
  <span class="word">
    <For each={Array.from(props.letters)}>{(letter) => <b>{letter}</b>}</For>
  </span>
);

export const Sign = (props: { readonly touches?: HeldElement['touches'] }): JSX.Element => (
  <div class="sign" {...props.touches}>
    <Word letters="Silly" /> <Word letters="Machines" />
  </div>
);
