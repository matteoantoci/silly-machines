import { Match, Switch } from 'solid-js';
import { placesOf } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import { Goodbye } from '../night/Goodbye';
import { NightTitle } from '../night/NightTitle';
import { WakeUp } from '../night/WakeUp';
import { Workshop } from '../workshop/Workshop';
import type { Cue } from '../../model/cue';
import type { Place } from '../../model/level';
import type { Routes } from '../routes';
import type { StageHandle } from '../stage/Stage';
import type { SessionController } from './controller';
import type { JSX } from '@solidjs/web';

interface WorkshopRouteProps {
  readonly routes: Routes;
  readonly session: SessionController;
  readonly stage: StageHandle;
  readonly onOpen: (place: Place) => void;
  readonly onCue: (cue: Cue) => void;
}

export const WorkshopRoute = (props: WorkshopRouteProps): JSX.Element => {
  const { routes, session, stage, onCue } = props;
  const places = placesOf(LEVELS);
  return (
    <Switch
      fallback={
        <Workshop
          places={places}
          stage={stage}
          onOpen={props.onOpen}
          onParent={routes.openParentArea}
          onShown={session.showWorkshop}
        />
      }
    >
      <Match when={routes.scene() === 'wake-up'}>
        <WakeUp stage={stage} places={places} onCue={onCue} onDone={routes.endScene} />
      </Match>
      <Match when={routes.scene() === 'goodbye'}>
        <Goodbye stage={stage} places={places} onCue={onCue} onDone={routes.endScene} />
      </Match>
      <Match when={session.state().kind === 'asleep'}>
        <NightTitle
          stage={stage}
          places={places}
          fadesIn={session.fadesToNight()}
          isReadyToWake={session.isReadyToWake()}
          onWake={routes.wake}
          onParent={routes.openParentArea}
        />
      </Match>
    </Switch>
  );
};
