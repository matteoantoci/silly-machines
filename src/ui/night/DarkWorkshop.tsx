import { Show } from 'solid-js';
import { Points } from '../stage/Points';
import { Room } from '../workshop/Room';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

type Light = 'night' | 'dawn' | 'falls' | 'fades-in' | 'rises';

interface DarkWorkshopProps {
  readonly stage: StageHandle;
  readonly light: Light;
  readonly isAsleep: boolean;
  readonly children?: JSX.Element;
}

const MOON = 'M98 84 A30 30 0 1 0 114 130 A25 25 0 0 1 98 84 Z';

const WindowSky = (props: { readonly isDawn: boolean }): JSX.Element => (
  <svg class="window-sky" viewBox="0 0 844 390">
    <circle cx="84" cy="115" r="60" fill={props.isDawn ? '#ffc48a' : '#26315f'} />
    <Show when={props.isDawn} fallback={<path d={MOON} fill="#f7edc4" />}>
      <circle cx="84" cy="146" r="22" fill="#fff0b0" />
    </Show>
  </svg>
);

export const DarkWorkshop = (props: DarkWorkshopProps): JSX.Element => (
  <>
    <Points stage={props.stage}>
      <Room isAsleep={props.isAsleep} />
    </Points>
    <div class={`darkness ${props.light}`} />
    <Points stage={props.stage}>
      <WindowSky isDawn={props.light === 'dawn' || props.light === 'rises'} />
      {props.children}
    </Points>
  </>
);
