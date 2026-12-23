import { createSignal } from 'solid-js';
import type { SessionStatus } from '../../model/session';
import type { SessionController } from './controller';
import type { Accessor } from 'solid-js';

type Scene = 'goodbye' | 'wake-up';

export interface Scenes {
  readonly scene: Accessor<Scene | null>;
  readonly sayGoodbye: () => void;
  readonly wake: () => void;
  readonly endScene: () => void;
  readonly openSessionNow: () => SessionStatus;
  readonly leaveParentArea: () => void;
}

export const createScenes = (session: SessionController): Scenes => {
  const [scene, setScene] = createSignal<Scene | null>(null);
  let wokenByParent = false;
  return {
    scene,
    sayGoodbye: () => {
      session.send('goodbye');
      setScene('goodbye');
    },
    wake: () => {
      if (session.send('wake-tap').state.kind === 'awake') {
        setScene('wake-up');
      }
    },
    endScene: () => setScene(null),
    openSessionNow: () => {
      wokenByParent = session.send('open-now').state.kind === 'awake';
      return session.status();
    },
    leaveParentArea: () => {
      if (wokenByParent) {
        wokenByParent = false;
        setScene('wake-up');
      }
    },
  };
};
