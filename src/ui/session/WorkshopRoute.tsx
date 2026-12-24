import { createMemo, untrack } from 'solid-js';
import { placeProgress } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import { createGoodbye } from '../night/Goodbye';
import { createNightTitle } from '../night/NightTitle';
import { createWakeUp } from '../night/WakeUp';
import { LivingRoom } from '../workshop/LivingRoom';
import { createWorkshop } from '../workshop/Workshop';
import type { PlayCue } from '../../model/cue';
import type { ProgressStore } from '../../shell/progress';
import type { Routes } from '../routes';
import type { StageHandle } from '../stage/Stage';
import type { RoomView } from '../workshop/room-view';
import type { SessionController } from './controller';
import type { JSX } from '@solidjs/web';

interface WorkshopRouteProps {
  readonly routes: Routes;
  readonly session: SessionController;
  readonly progress: ProgressStore;
  readonly stage: StageHandle;
  readonly onCue: PlayCue;
}

type SceneName = 'workshop' | 'night-title' | 'goodbye' | 'wake-up';

export const WorkshopRoute = (props: WorkshopRouteProps): JSX.Element => {
  const { routes, session, stage, onCue } = props;
  const places = createMemo(() => placeProgress(LEVELS, props.progress.now().finished));
  const scenes: Readonly<Record<SceneName, () => RoomView>> = {
    goodbye: () => createGoodbye({ stage, onCue, onDone: routes.endScene }),
    'wake-up': () => createWakeUp({ stage, onCue, onDone: routes.endScene }),
    'night-title': () =>
      createNightTitle({
        stage,
        onCue,
        fadesIn: session.fadesToNight(),
        isReadyToWake: session.isReadyToWake,
        onWake: routes.wake,
        onParent: routes.openParentArea,
      }),
    workshop: () =>
      createWorkshop({
        stage,
        onCue,
        onOpen: routes.openPlace,
        onParent: routes.openParentArea,
        onShown: session.showWorkshop,
      }),
  };
  const name = createMemo(
    (): SceneName => routes.scene() ?? (session.state().kind === 'asleep' ? 'night-title' : 'workshop')
  );
  const view = createMemo(() => {
    const createView = scenes[name()];
    return untrack(createView);
  });
  return <LivingRoom view={view()} places={places()} stage={stage} />;
};
