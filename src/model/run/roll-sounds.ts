import { UNIT, type Machine, type Thing } from './machine';
import type { Cue } from '../cue';

const ROLLED = 6;

const hasRolled = ({ body, plan }: Thing): boolean => Math.abs(body.translation().x * UNIT - plan.x) > ROLLED;

export const createRollSounds = ({ movers }: Machine, play: (cue: Cue) => void): ((at: number) => void) => {
  const silent = new Set(movers.filter(({ plan }) => plan.isOnWheels));
  return (at) => {
    for (const cart of [...silent].filter(hasRolled)) {
      silent.delete(cart);
      play({ at, sound: 'cart', seconds: 0.7 });
    }
  };
};
