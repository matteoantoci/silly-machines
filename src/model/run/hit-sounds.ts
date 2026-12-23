import type { Cue, Sound } from '../cue';
import type { Contact } from './machine';

const QUIET = 45;
const ECHO_SECONDS = 0.09;

const soundOf = ({ sides }: Contact): Sound =>
  sides.map(({ plan }) => plan.material.sound).find((sound) => sound !== 'thud') ?? 'thud';

export const createHitSounds = (play: (cue: Cue) => void): ((contact: Contact) => void) => {
  const lastAt = new Map<string, number>();
  return (contact) => {
    const { at, sides, speed } = contact;
    if (speed < QUIET) {
      return;
    }
    const sound = soundOf(contact);
    const movers = sides.filter(({ isMover }) => isMover).map(({ plan }) => plan);
    const key = [sound, ...movers.map(({ id }) => id)].join(' ');
    if (at - (lastAt.get(key) ?? -1) < ECHO_SECONDS) {
      return;
    }
    lastAt.set(key, at);
    const tone = sound === 'clack' ? (movers[0]?.tone ?? 0) : 0;
    play({ at, sound, gain: Math.min(1, 0.25 + speed / 420), rate: 1 + tone * 0.1 });
  };
};
