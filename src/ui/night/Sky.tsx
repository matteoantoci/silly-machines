import { For } from 'solid-js';
import type { SkyName } from '../workshop/room-view';
import type { JSX } from '@solidjs/web';

const STARS = [
  [52, 78, 1.6],
  [70, 96, 1.1],
  [44, 104, 1.2],
  [76, 68, 1.2],
  [97, 134, 1.2],
  [122, 128, 1.5],
  [60, 134, 1.4],
] as const;

const WindowHills = (props: { readonly back: string; readonly front: string }): JSX.Element => (
  <>
    <path d="M10 156 Q50 134 88 152 T160 146 V190 H10 Z" fill={props.back} />
    <path d="M10 168 Q60 150 100 164 T160 160 V190 H10 Z" fill={props.front} />
  </>
);

const SKIES: Readonly<Record<SkyName, () => JSX.Element>> = {
  sunset: () => (
    <>
      <linearGradient id="sunset-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.2" stop-color="#f7b58d" />
        <stop offset="0.75" stop-color="#ffdca0" />
      </linearGradient>
      <rect x="10" y="45" width="150" height="145" fill="url(#sunset-sky)" />
      <circle cx="113" cy="146" r="25" fill="#ffd9a0" opacity="0.7" />
      <circle cx="113" cy="146" r="18" fill="#ff9257" />
      <WindowHills back="#c9a676" front="#a99566" />
    </>
  ),
  night: () => (
    <>
      <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stop-color="#1d2a5c" />
        <stop offset="0.9" stop-color="#46579a" />
      </linearGradient>
      <rect x="10" y="45" width="150" height="145" fill="url(#night-sky)" />
      <For each={STARS}>{([x, y, radius]) => <circle cx={x} cy={y} r={radius} fill="#fff6d2" />}</For>
      <circle cx="113" cy="88" r="21" fill="#f7edc4" opacity="0.16" />
      <circle cx="113" cy="88" r="15" fill="#f7edc4" />
      <WindowHills back="#2f3f73" front="#26345f" />
    </>
  ),
  dawn: () => (
    <>
      <linearGradient id="dawn-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stop-color="#a9c3ea" />
        <stop offset="0.5" stop-color="#ffd3b8" />
        <stop offset="0.8" stop-color="#ffe9a8" />
      </linearGradient>
      <rect x="10" y="45" width="150" height="145" fill="url(#dawn-sky)" />
      <circle cx="113" cy="138" r="31" fill="#fff0b0" opacity="0.6" />
      <circle cx="113" cy="138" r="21" fill="#ffd24a" />
      <WindowHills back="#b9c79a" front="#9db287" />
    </>
  ),
};

export const Sky = (props: { readonly name: SkyName; readonly isShown: boolean }): JSX.Element => (
  <svg class={{ 'window-sky': true, away: !props.isShown }} data-sky={props.name} viewBox="0 0 844 390">
    {SKIES[props.name]()}
  </svg>
);
