import { createSignal } from 'solid-js';
import type { SavedSwitch } from '../../shell/switches';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

interface SoundSwitchProps {
  readonly name: string;
  readonly label: string;
  readonly saved: SavedSwitch;
}

const SoundSwitch = (props: SoundSwitchProps): JSX.Element => {
  const [isOn, setIsOn] = createSignal(props.saved.isOn());
  const turn = (): void => {
    const next = !props.saved.isOn();
    props.saved.turn(next);
    setIsOn(next);
  };
  return (
    <button
      type="button"
      class={`parent-switch ${props.name}-switch`}
      role="switch"
      aria-checked={isOn() ? 'true' : 'false'}
      onClick={turn}
    >
      {props.label}: {isOn() ? 'On' : 'Off'}
    </button>
  );
};

export const Sound = (props: ParentTools): JSX.Element => (
  <section>
    <h2>Music and sounds</h2>
    <div class="parent-levels">
      <SoundSwitch name="music" label="Music" saved={props.switches.music} />
      <SoundSwitch name="sounds" label="Sounds" saved={props.switches.sounds} />
    </div>
    <p>The game also plays when the phone is on silent. Turn both off for a silent game.</p>
  </section>
);
