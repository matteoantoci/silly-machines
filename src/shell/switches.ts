import type { Texts } from './progress';

const VERSION = 1;

type SwitchName = 'music' | 'sounds';

export interface SavedSwitch {
  readonly isOn: () => boolean;
  readonly turn: (isOn: boolean) => void;
  readonly onTurn: (listener: () => void) => void;
}

export type SoundSwitches = Readonly<Record<SwitchName, SavedSwitch>>;

const recordOf = (isOn: boolean): string => JSON.stringify({ version: VERSION, isOn });

const read = (storage: Texts, key: string): boolean => {
  try {
    return storage.getItem(key) !== recordOf(false);
  } catch {
    return true;
  }
};

const write = (storage: Texts, key: string, isOn: boolean): void => {
  try {
    storage.setItem(key, recordOf(isOn));
  } catch {
    return;
  }
};

export const openSwitch = (storage: Texts, name: SwitchName): SavedSwitch => {
  const key = `silly-machines:${name}`;
  const listeners: (() => void)[] = [];
  let isOn = read(storage, key);
  return {
    isOn: () => isOn,
    turn: (next) => {
      isOn = next;
      write(storage, key, next);
      for (const listener of listeners) {
        listener();
      }
    },
    onTurn: (listener) => {
      listeners.push(listener);
    },
  };
};

export const openSoundSwitches = (storage: Texts): SoundSwitches => ({
  music: openSwitch(storage, 'music'),
  sounds: openSwitch(storage, 'sounds'),
});
