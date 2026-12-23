import { For, Show } from 'solid-js';
import { ease } from '../../model/ease';
import type { JSX } from '@solidjs/web';

const LENSES = [
  { x: 262.8, y: 171 },
  { x: 380.4, y: 171 },
] as const;
const RADIUS = 35.5;
const MOUTH = { x: 326, top: 318, width: 27, height: 27 } as const;

const curveOf = ({ x, y }: (typeof LENSES)[number], lids: number): string => {
  const edge = y - RADIUS * (1 - lids * (1.72 - 0.47 * lids));
  const sag = 30 * (lids - 0.3);
  return `${x - RADIUS - 3} ${edge} Q${x} ${edge + sag} ${x + RADIUS + 3} ${edge}`;
};

const Lids = (props: { readonly lids: number }): JSX.Element => (
  <For each={LENSES}>
    {(lens, index) => (
      <g clip-path={`url(#lens-${index()})`}>
        <clipPath id={`lens-${index()}`}>
          <circle cx={lens.x} cy={lens.y} r={RADIUS} />
        </clipPath>
        <path
          d={`M${curveOf(lens, props.lids)} V${lens.y + RADIUS + 2} H${lens.x - RADIUS - 3} Z`}
          fill="#eab594"
          opacity={ease(props.lids, 0.9, 1)}
        />
        <path d={`M${curveOf(lens, props.lids)} V${lens.y - RADIUS - 2} H${lens.x - RADIUS - 3} Z`} fill="url(#lid)" />
        <path d={`M${curveOf(lens, props.lids)}`} stroke="#7b4630" stroke-width="6" fill="none" />
      </g>
    )}
  </For>
);

const Mouth = (props: { readonly yawn: number }): JSX.Element => {
  const height = (): number => 4 + (MOUTH.height - 4) * props.yawn;
  const width = (): number => MOUTH.width * (0.75 + 0.25 * props.yawn);
  const middle = (): number => MOUTH.top + height();
  return (
    <g>
      <clipPath id="mouth">
        <ellipse cx={MOUTH.x} cy={middle()} rx={width()} ry={height()} />
      </clipPath>
      <ellipse cx={MOUTH.x} cy={middle()} rx={width()} ry={height()} fill="#5b2420" />
      <ellipse
        cx={MOUTH.x}
        cy={middle() + height()}
        rx={width() * 0.75}
        ry={height() * 0.75}
        fill="#e0707c"
        clip-path="url(#mouth)"
      />
    </g>
  );
};

export const LidsAndMouth = (props: { readonly lids: number; readonly yawn: number }): JSX.Element => (
  <svg class="lids-and-mouth" viewBox="0 0 607 829">
    <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c98f6e" />
      <stop offset="1" stop-color="#eab594" />
    </linearGradient>
    <Show when={props.lids > 0}>
      <Lids lids={props.lids} />
    </Show>
    <Show when={props.yawn > 0}>
      <Mouth yawn={props.yawn} />
    </Show>
  </svg>
);
