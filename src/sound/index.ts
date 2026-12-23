import { inBackground } from '../background';
import { createCuePlayer, SOUND_FILES } from './cues';
import { createEngine, type AudioHost } from './engine';
import type { Cue } from '../model/cue';

declare global {
  interface Navigator {
    readonly audioSession?: { type: string };
  }
}

const DECODE_RATE = 44_100;

const download = async (file: string): Promise<ArrayBuffer> => {
  const response = await fetch(`${import.meta.env.BASE_URL}${file}`);
  if (!response.ok) {
    throw new Error(`${file}: HTTP ${response.status}`);
  }
  return response.arrayBuffer();
};

const browserAudio = (): AudioHost => ({
  page: document,
  window,
  session: navigator.audioSession,
  openContext: () => new AudioContext(),
  openDecoder: () => new OfflineAudioContext(1, 1, DECODE_RATE),
  download,
});

export const installSound = (): ((cue: Cue) => void) => {
  const engine = createEngine(browserAudio());
  for (const file of SOUND_FILES) {
    inBackground(() => engine.load(file));
  }
  return createCuePlayer(engine, () => performance.now() / 1000);
};
