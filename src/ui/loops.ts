import { createEffect } from 'solid-js';
import type { LoopName, Music } from '../sound';
import type { Routes, Screen } from './routes';
import type { SessionController } from './session/controller';

interface Conductor {
  readonly routes: Routes;
  readonly session: SessionController;
  readonly music: Music;
}

const loopOf = (screen: Screen): LoopName => ('place' in screen ? screen.place : 'workshop');

export const playLoops = ({ routes, session, music }: Conductor): void => {
  createEffect(
    () => session.state().kind === 'asleep',
    (isNight) => (isNight ? music.sleep() : music.wake())
  );
  createEffect(() => loopOf(routes.screen()), music.play);
};
