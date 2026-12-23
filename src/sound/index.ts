import { inBackground } from '../background';
import { createCuePlayer, SOUND_FILES } from './cues';
import { createEngine, type AudioHost } from './engine';
import { LOOPS } from './loops';
import { createMusic, type LoopName, type Music } from './music';
import type { Cue } from '../model/cue';
import type { SoundSwitches } from '../shell/switches';

export type { LoopName, Music };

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

interface Sound {
  readonly playCue: (cue: Cue) => void;
  readonly music: Music;
}

const wait = (seconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

export const installSound = (switches: SoundSwitches): Sound => {
  const engine = createEngine(browserAudio());
  for (const file of SOUND_FILES) {
    inBackground(() => engine.load(file));
  }
  const music = createMusic({ engine, loops: LOOPS, isOn: switches.music.isOn, wait });
  switches.music.onTurn(music.update);
  const playCue = createCuePlayer({ engine, now: () => performance.now() / 1000, isOn: switches.sounds.isOn });
  return { playCue, music };
};
