import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';

const ARCH_STONES = 7;
const ARCH = { x: 52, y: 44, across: 40, up: 32, thickness: 12 } as const;

const onArch = (stone: number, outwards: number): string => {
  const angle = Math.PI * (1 + stone / ARCH_STONES);
  const x = ARCH.x + (ARCH.across + outwards) * Math.cos(angle);
  const y = ARCH.y + (ARCH.up + outwards) * Math.sin(angle);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};

const archStone = (stone: number): string =>
  `M${onArch(stone, 0)} L${onArch(stone, ARCH.thickness)} L${onArch(stone + 1, ARCH.thickness)} L${onArch(stone + 1, 0)} Z`;

const STONES: readonly string[] = [
  ...Array.from({ length: ARCH_STONES }, (_, stone) => archStone(stone)),
  'M0 44 H12 V60 H0 Z',
  'M0 60 H12 V79 H0 Z',
  'M0 79 H12 V92 H0 Z',
  'M92 44 H104 V63 H92 Z',
  'M92 63 H104 V78 H92 Z',
  'M92 78 H104 V92 H92 Z',
  'M0 92 H36 V104 H0 Z',
  'M36 92 H71 V104 H36 Z',
  'M71 92 H104 V104 H71 Z',
];

const FRAME = 'M6 104 A6 6 0 0 1 0 98 V44 A52 44 0 0 1 104 44 V98 A6 6 0 0 1 98 104 Z';
const OPENING = 'M12 92 V44 A40 32 0 0 1 92 44 V92 Z';

export const CastleWindow = (props: { readonly picture: string }): JSX.Element => (
  <span class="castle-window">
    <span class="light">
      <img src={props.picture} alt="" decoding="sync" draggable="false" />
    </span>
    <svg viewBox="0 0 104 104">
      <path class="mortar" d={`${FRAME} ${OPENING}`} />
      <g class="stones">
        <For each={STONES}>{(stone) => <path d={stone} />}</For>
      </g>
      <path class="timber" d={OPENING} />
      <path class="timber-shine" d={OPENING} />
    </svg>
  </span>
);
