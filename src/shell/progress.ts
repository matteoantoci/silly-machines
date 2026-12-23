import { FRESH_PROGRESS, readProgress, storedProgress, type Progress } from '../model/progress';
import type { Level } from '../model/level';

const KEY = 'silly-machines:progress';

export type Texts = Pick<Storage, 'getItem' | 'setItem'>;

export const browserTexts: Texts = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, text) => localStorage.setItem(key, text),
};

export interface ProgressStore {
  readonly now: () => Progress;
  readonly change: (next: Progress) => boolean;
  readonly save: () => void;
}

const read = (storage: Texts, levels: readonly Level[]): Progress => {
  try {
    return readProgress(JSON.parse(storage.getItem(KEY) ?? 'null'), levels) ?? FRESH_PROGRESS;
  } catch {
    return FRESH_PROGRESS;
  }
};

const write = (storage: Texts, progress: Progress): boolean => {
  try {
    storage.setItem(KEY, JSON.stringify(storedProgress(progress)));
    return true;
  } catch {
    return false;
  }
};

export const openProgress = (storage: Texts, levels: readonly Level[]): ProgressStore => {
  let progress = read(storage, levels);
  return {
    now: () => progress,
    change: (next) => {
      progress = next;
      return write(storage, progress);
    },
    save: () => {
      write(storage, progress);
    },
  };
};
