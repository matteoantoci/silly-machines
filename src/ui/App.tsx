import { createSignal } from 'solid-js';
import { castle3 } from '../model/levels/castle-3';
import { LevelScreen } from './level/LevelScreen';
import { SpeedReadout } from './readout/SpeedReadout';
import { Stage } from './stage/Stage';
import type { Cue } from '../model/cue';
import type { Placement } from '../model/level';
import type { JSX } from '@solidjs/web';

export const App = (props: { readonly onCue: (cue: Cue) => void }): JSX.Element => {
  const [placement, setPlacement] = createSignal<Placement>([]);
  return (
    <Stage>
      {(stage) => (
        <>
          <LevelScreen
            level={castle3}
            placement={placement()}
            stage={stage}
            onCue={props.onCue}
            onPlacement={setPlacement}
          />
          <SpeedReadout stage={stage} />
        </>
      )}
    </Stage>
  );
};
