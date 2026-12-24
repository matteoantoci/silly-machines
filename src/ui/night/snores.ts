import { BREATH_SECONDS, secondsUntilABreath } from './breath';
import type { Cue, PlayCue } from '../../model/cue';

export const SNORES = 3;

const SNORE: Cue = { at: 0, sound: 'snore' };
const HALF_A_BREATH = BREATH_SECONDS / 2;

interface Snores {
  readonly start: () => void;
  readonly stop: () => void;
}

export const createSnores = (play: PlayCue): Snores => {
  let left = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hush: (() => void) | undefined;
  const snore = (): void => {
    hush = play(SNORE);
    left -= 1;
    timer = left > 0 ? setTimeout(snore, (HALF_A_BREATH + secondsUntilABreath(HALF_A_BREATH)) * 1000) : undefined;
  };
  return {
    start: () => {
      left = SNORES;
      timer ??= setTimeout(snore, secondsUntilABreath() * 1000);
    },
    stop: () => {
      clearTimeout(timer);
      timer = undefined;
      hush?.();
    },
  };
};
