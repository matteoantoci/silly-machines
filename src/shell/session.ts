import { restoreSession, restoreSettings, storedSession, storedSettings } from '../model/session';
import { SESSION_KEYS } from './session-keys';
import { readRecord, writeRecord, type Texts } from './texts';
import type { PlayDay, SessionSettings, SessionState } from '../model/session';

export interface SessionStore {
  readonly read: (now: number, day: PlayDay) => SessionState;
  readonly write: (state: SessionState) => void;
  readonly settings: () => SessionSettings;
  readonly changeSettings: (next: SessionSettings) => void;
}

export const openSessionStore = (storage: Texts): SessionStore => {
  let settings = restoreSettings(readRecord(storage, SESSION_KEYS.settings));
  return {
    read: (now, day) => restoreSession(readRecord(storage, SESSION_KEYS.session), now, day),
    write: (state) => {
      writeRecord(storage, SESSION_KEYS.session, storedSession(state));
    },
    settings: () => settings,
    changeSettings: (next) => {
      settings = next;
      writeRecord(storage, SESSION_KEYS.settings, storedSettings(next));
    },
  };
};
