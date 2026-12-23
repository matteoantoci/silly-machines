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
  readonly change: (next: Progress) => void;
  readonly save: () => void;
}

const read = (storage: Texts, levels: readonly Level[]): Progress => {
  try {
    return readProgress(JSON.parse(storage.getItem(KEY) ?? 'null'), levels) ?? FRESH_PROGRESS;
  } catch {
    return FRESH_PROGRESS;
  }
};

const write = (storage: Texts, progress: Progress): void => {
  try {
    storage.setItem(KEY, JSON.stringify(storedProgress(progress)));
  } catch {
    return;
  }
};

export const openProgress = (storage: Texts, levels: readonly Level[]): ProgressStore => {
  let progress = read(storage, levels);
  const save = (): void => write(storage, progress);
  return {
    now: () => progress,
    change: (next) => {
      progress = next;
      save();
    },
    save,
  };
};
