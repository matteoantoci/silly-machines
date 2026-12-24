import { createMemo, Match, Switch } from 'solid-js';
import { placeProgress } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import { Goodbye } from '../night/Goodbye';
import { NightTitle } from '../night/NightTitle';
import { WakeUp } from '../night/WakeUp';
import { Workshop } from '../workshop/Workshop';
import type { PlayCue } from '../../model/cue';
import type { ProgressStore } from '../../shell/progress';
import type { Routes } from '../routes';
import type { StageHandle } from '../stage/Stage';
import type { SessionController } from './controller';
import type { JSX } from '@solidjs/web';

interface WorkshopRouteProps {
  readonly routes: Routes;
  readonly session: SessionController;
  readonly progress: ProgressStore;
  readonly stage: StageHandle;
  readonly onCue: PlayCue;
}

export const WorkshopRoute = (props: WorkshopRouteProps): JSX.Element => {
  const { routes, session, stage, onCue } = props;
  const places = createMemo(() => placeProgress(LEVELS, props.progress.now().finished));
  return (
    <Switch
      fallback={
        <Workshop
          places={places()}
          stage={stage}
          onOpen={routes.openPlace}
          onCue={onCue}
          onParent={routes.openParentArea}
          onShown={session.showWorkshop}
        />
      }
    >
      <Match when={routes.scene() === 'wake-up'}>
        <WakeUp stage={stage} places={places()} onCue={onCue} onDone={routes.endScene} />
      </Match>
      <Match when={routes.scene() === 'goodbye'}>
        <Goodbye stage={stage} places={places()} onCue={onCue} onDone={routes.endScene} />
      </Match>
      <Match when={session.state().kind === 'asleep'}>
        <NightTitle
          stage={stage}
          places={places()}
          fadesIn={session.fadesToNight()}
          isReadyToWake={session.isReadyToWake()}
          onCue={onCue}
          onWake={routes.wake}
          onParent={routes.openParentArea}
        />
      </Match>
    </Switch>
  );
};
