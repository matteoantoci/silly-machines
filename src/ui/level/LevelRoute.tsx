import { createSignal, onCleanup, Show } from 'solid-js';
import { ArrowButton } from '../buttons/ArrowButton';
import { Points } from '../stage/Points';
import { LevelScreen } from './LevelScreen';
import type { Level, Placement } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { LevelEvents } from './game';
import type { JSX } from '@solidjs/web';

interface LevelRouteProps extends LevelEvents {
  readonly level: Level;
  readonly placement: Placement;
  readonly isLast: boolean;
  readonly stage: StageHandle;
  readonly onRunning: (isRunning: boolean) => void;
  readonly onLeave: () => void;
}

export const LevelRoute = (props: LevelRouteProps): JSX.Element => {
  const [hasEnded, setHasEnded] = createSignal(false);
  onCleanup(() => props.onRunning(false));
  return (
    <>
      <LevelScreen
        level={props.level}
        placement={props.placement}
        isLast={props.isLast}
        stage={props.stage}
        onCue={props.onCue}
        onPlacement={props.onPlacement}
        onPhase={(phase) => {
          setHasEnded(phase === 'ended');
          props.onRunning(phase === 'run');
          props.onPhase(phase);
        }}
        onPress={props.onPress}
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
