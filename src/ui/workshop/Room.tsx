import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

const Lamp = (props: { readonly x: number }): JSX.Element => (
  <g transform={`translate(${props.x} 0)`}>
    <path d="M0 -400 V42" stroke="#b8a58c" stroke-width="3" />
    <ellipse cx="0" cy="75" rx="12" ry="8" fill="#fffbe0" />
    <path d="M-30 74 C-28 52 -14 42 0 42 S28 52 30 74 Z" fill="#f0cf72" />
  </g>
);

const RoundWindow = (): JSX.Element => (
  <g transform="translate(84 115)">
    <circle r="80" fill="#ddd3c4" />
    <circle r="62" fill="#fffbe6" stroke="#cbb394" stroke-width="5" />
    <path d="M0 -62 V62 M-62 0 H62" stroke="#cbb394" stroke-width="7" />
  </g>
);

const Bed = (): JSX.Element => (
  <g>
    <path d="M25 312 V222 M160 312 V285" stroke="#a87848" stroke-width="11" stroke-linecap="round" />
    <rect x="25" y="268" width="136" height="32" rx="6" fill="#c99a63" />
    <rect x="30" y="246" width="50" height="30" rx="13" fill="#fff" />
    <path d="M66 254 H146 Q162 254 162 270 V292 H60 Z" fill="#3f9fa3" />
  </g>
);

const Coat = (): JSX.Element => (
  <g>
    <path d="M202 304 V334 M223 304 V334" stroke="#2f9048" stroke-width="15" />
    <ellipse cx="198" cy="340" rx="13" ry="6" fill="#d9402f" />
    <ellipse cx="228" cy="340" rx="13" ry="6" fill="#d9402f" />
    <path d="M196 268 L166 272 M229 268 L259 272" stroke="#fff" stroke-width="13" stroke-linecap="round" />
    <circle cx="163" cy="271" r="7" fill="#f3c3a0" />
    <circle cx="262" cy="271" r="7" fill="#f3c3a0" />
    <rect x="186" y="254" width="53" height="70" rx="14" fill="#fff" />
    <rect x="200" y="254" width="25" height="58" rx="10" fill="#f4c531" />
  </g>
);

const Head = (): JSX.Element => (
  <g>
    <g fill="#ece9e4">
      <circle cx="182" cy="226" r="17" />
      <circle cx="243" cy="226" r="17" />
      <circle cx="195" cy="210" r="16" />
      <circle cx="230" cy="210" r="16" />
      <circle cx="212" cy="205" r="16" />
    </g>
    <rect x="189" y="208" width="47" height="54" rx="22" fill="#f3c3a0" />
    <g fill="#fff" stroke="#24777b" stroke-width="4">
      <circle cx="202" cy="226" r="9" />
      <circle cx="223" cy="226" r="9" />
    </g>
    <circle cx="202" cy="226" r="3" fill="#1d1a1a" />
    <circle cx="223" cy="226" r="3" fill="#1d1a1a" />
    <circle cx="212.5" cy="238" r="6" fill="#ea7c8a" />
    <path d="M196 249 Q212 238 229 249" stroke="#ece9e4" stroke-width="8" stroke-linecap="round" fill="none" />
    <path d="M207 256 H218" stroke="#7a4f22" stroke-width="2" />
  </g>
);

const SleepingHead = (): JSX.Element => (
  <g transform="translate(58 250) rotate(-80)">
    <g fill="#ece9e4">
      <circle cx="-22" cy="-4" r="13" />
      <circle cx="22" cy="-4" r="13" />
    </g>
    <rect x="-22" y="-24" width="44" height="50" rx="21" fill="#f3c3a0" />
    <path d="M-15 -4 Q-9 2 -3 -4 M3 -4 Q9 2 15 -4" stroke="#1d1a1a" stroke-width="2.5" fill="none" />
    <circle cx="0" cy="5" r="5" fill="#ea7c8a" />
    <path d="M-15 15 Q0 5 15 15" stroke="#ece9e4" stroke-width="7" stroke-linecap="round" fill="none" />
    <path d="M-24 -14 Q-10 -62 30 -48 Q12 -38 24 -14 Z" fill="#5b6fc4" />
    <circle cx="30" cy="-48" r="7" fill="#fff" />
  </g>
);

export const Room = (props: { readonly isAsleep?: boolean }): JSX.Element => (
  <svg class="room" viewBox="0 0 844 390">
    <rect x="-1000" y="-1000" width="2844" height="1300" fill="#f6efe2" />
    <rect x="-1000" y="300" width="2844" height="1300" fill="#ecdcc0" />
    <path d="M-1000 300 H1844 M-1000 340 H1844 M-1000 376 H1844" stroke="#dcc7a4" stroke-width="2" />
    <RoundWindow />
    <Lamp x={225} />
    <Lamp x={611} />
    <path d="M324 -400 V50 M512 -400 V50" stroke="#cbb394" stroke-width="6" />
    <Bed />
    <Show
      when={props.isAsleep}
      fallback={
        <>
          <Coat />
          <Head />
        </>
      }
    >
      <SleepingHead />
    </Show>
  </svg>
);
