import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

export const SpeedSwitch = (props: ParentTools): JSX.Element => (
  <section>
    <h2>Speed</h2>
    <button
      type="button"
      class="parent-switch speed-switch"
      role="switch"
      aria-checked={props.isSpeedShown ? 'true' : 'false'}
      onClick={() => props.onShowSpeed(!props.isSpeedShown)}
    >
      Speed over the game: {props.isSpeedShown ? 'On' : 'Off'}
    </button>
    <p>Shows the frames per second and the time of a run. It goes off when the app starts again.</p>
  </section>
);
