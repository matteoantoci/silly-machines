import { createSignal, Show } from 'solid-js';
import { ArrowButton } from '../buttons/ArrowButton';
import { Points } from '../stage/Points';
import { LevelScreen } from './LevelScreen';
import type { Level, Placement } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { LevelEvents } from './game';
import type { JSX } from '@solidjs/web';

interface LevelRouteProps extends Omit<LevelEvents, 'onPhase'> {
  readonly level: Level;
  readonly placement: Placement;
  readonly stage: StageHandle;
  readonly onLeave: () => void;
}

export const LevelRoute = (props: LevelRouteProps): JSX.Element => {
  const [hasEnded, setHasEnded] = createSignal(false);
  return (
    <>
      <LevelScreen
        level={props.level}
        placement={props.placement}
        stage={props.stage}
        onCue={props.onCue}
        onPlacement={props.onPlacement}
        onPhase={(phase) => setHasEnded(phase === 'ended')}
        onWin={props.onWin}
      />
      <Points stage={props.stage}>
        <ArrowButton kind="back" onPress={props.onLeave} />
        <Show when={hasEnded()}>
          <ArrowButton kind="onward" onPress={props.onLeave} />
        </Show>
      </Points>
    </>
  );
};
