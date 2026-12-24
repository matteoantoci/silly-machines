import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';

const DARKEST = { brightness: 0.68, saturation: 0.8 } as const;

const Word = (props: { readonly letters: string }): JSX.Element => (
  <span class="word">
    <For each={Array.from(props.letters)}>{(letter) => <b>{letter}</b>}</For>
  </span>
);

const filterIn = (dark: number): string => {
  const { brightness, saturation } = DARKEST;
  return dark === 0 ? 'none' : `brightness(${1 - dark * (1 - brightness)}) saturate(${1 - dark * (1 - saturation)})`;
};

export const Sign = (props: { readonly dark: number }): JSX.Element => (
  <div class="sign" style={{ filter: filterIn(props.dark) }}>
    <Word letters="Silly" /> <Word letters="Machines" />
  </div>
);
