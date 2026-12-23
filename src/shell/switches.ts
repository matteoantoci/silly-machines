import { readRecord, writeRecord, type Texts } from './texts';

const VERSION = 1;

type SwitchName = 'music' | 'sounds';

export interface SavedSwitch {
  readonly isOn: () => boolean;
  readonly turn: (isOn: boolean) => void;
  readonly onTurn: (listener: () => void) => void;
}

export type SoundSwitches = Readonly<Record<SwitchName, SavedSwitch>>;

const recordOf = (isOn: boolean) => ({ version: VERSION, isOn });

const OFF = JSON.stringify(recordOf(false));

export const openSwitch = (storage: Texts, name: SwitchName): SavedSwitch => {
  const key = `silly-machines:${name}`;
  const listeners: (() => void)[] = [];
  let isOn = JSON.stringify(readRecord(storage, key)) !== OFF;
  return {
    isOn: () => isOn,
    turn: (next) => {
      isOn = next;
      writeRecord(storage, key, recordOf(next));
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
