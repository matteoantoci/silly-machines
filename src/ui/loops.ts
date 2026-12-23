import { createEffect } from 'solid-js';
import type { LoopName, Music } from '../sound';
import type { Routes, Screen } from './routes';

const loopOf = (screen: Screen): LoopName => ('place' in screen ? screen.place : 'workshop');

export const playLoops = ({ screen }: Routes, { play }: Music): void => {
  createEffect(() => loopOf(screen()), play);
};
