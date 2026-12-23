import type { JSX } from '@solidjs/web';

export const SleepingHead = (): JSX.Element => (
  <svg class="sleeping-head" viewBox="0 0 844 390">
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
  </svg>
);
