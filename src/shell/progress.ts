import { FRESH_PROGRESS, readProgress, storedProgress, type Progress } from '../model/progress';
import { readRecord, writeRecord, type Texts } from './texts';
import type { Level } from '../model/level';

const KEY = 'silly-machines:progress';

export interface ProgressStore {
  readonly now: () => Progress;
  readonly change: (next: Progress) => boolean;
  readonly save: () => void;
}

export const openProgress = (storage: Texts, levels: readonly Level[]): ProgressStore => {
  let progress = readProgress(readRecord(storage, KEY), levels) ?? FRESH_PROGRESS;
  const write = (): boolean => writeRecord(storage, KEY, storedProgress(progress));
  return {
    now: () => progress,
    change: (next) => {
      progress = next;
      return write();
    },
    save: () => {
      write();
    },
  };
};
