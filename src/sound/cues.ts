import { outputOf } from './output';
import type { Cue, PlayCue, Sound } from '../model/cue';
import type { Engine } from './engine';

type RecordedSound = Exclude<Sound, 'pop'>;

const LOUDNESS: Readonly<Record<RecordedSound, number>> = {
  roll: 0.35,
  thud: 0.7,
  boing: 0.6,
  click: 0.7,
  fan: 0.22,
  hum: 0.3,
  cart: 0.4,
  clack: 0.8,
  squeak: 0.4,
  kick: 0.832,
  sneeze: 0.462,
  cheer: 0.351,
  tap: 0.473,
  place: 1.175,
  whistle: 0.168,
  yawn: 0.295,
  snore: 0.254,
};

const POP = { loudness: 0.4, from: 420, to: 900, rise: 0.08, seconds: 0.12 } as const;
const FADE_SECONDS = 0.12;
const LATEST_START = 0.25;
const SILENCE = 0.01;
const HUSH_SECONDS = 0.1;

const nothing = (): void => undefined;

const fileOf = (sound: string): string => `sounds/${sound}.m4a`;

export const SOUND_FILES: readonly string[] = Object.keys(LOUDNESS).map(fileOf);

const volumeOf = (context: AudioContext, gain: number): GainNode => {
  const volume = context.createGain();
  volume.gain.value = gain;
  volume.connect(outputOf(context));
  return volume;
};

const playPop = (context: AudioContext, { rate = 1, gain = 1, delay = 0 }: Cue): void => {
  const now = context.currentTime + delay;
  const tone = context.createOscillator();
  const volume = volumeOf(context, POP.loudness * gain);
  tone.frequency.setValueAtTime(POP.from * rate, now);
  tone.frequency.exponentialRampToValueAtTime(POP.to * rate, now + POP.rise);
  volume.gain.setValueAtTime(POP.loudness * gain, now);
  volume.gain.exponentialRampToValueAtTime(SILENCE, now + POP.seconds);
  tone.connect(volume);
  tone.start(now);
  tone.stop(now + POP.seconds);
};

const playRecording = (context: AudioContext, buffer: AudioBuffer, { cue, loudness }: Recording): (() => void) => {
  const { rate = 1, gain = 1, delay = 0, seconds } = cue;
  const now = context.currentTime + delay;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const volume = volumeOf(context, loudness * gain);
  source.connect(volume);
  source.start(now);
  if (seconds !== undefined) {
    volume.gain.setTargetAtTime(0, now + seconds - FADE_SECONDS, FADE_SECONDS / 3);
    source.stop(now + seconds + FADE_SECONDS);
  }
  return () => {
    volume.gain.setTargetAtTime(0, context.currentTime, HUSH_SECONDS / 5);
    source.stop(context.currentTime + HUSH_SECONDS);
  };
};

interface Recording {
  readonly cue: Cue;
  readonly loudness: number;
}

const whenRunning = (context: AudioContext, now: () => number, play: () => void): (() => void) => {
  if (context.state === 'running') {
    play();
    return nothing;
  }
  const askedAt = now();
  const onChange = (): void => {
    context.removeEventListener('statechange', onChange);
    if (context.state === 'running' && now() - askedAt < LATEST_START) {
      play();
    }
  };
  context.addEventListener('statechange', onChange);
  return () => context.removeEventListener('statechange', onChange);
};

interface CuePlayer {
  readonly engine: Engine;
  readonly now: () => number;
  readonly isOn: () => boolean;
}

export const createCuePlayer = ({ engine, now, isOn }: CuePlayer): PlayCue => {
  const playIn = (context: AudioContext, cue: Cue): (() => void) => {
    if (cue.sound === 'pop') {
      playPop(context, cue);
      return nothing;
    }
    const buffer = engine.ready(fileOf(cue.sound));
    return buffer ? playRecording(context, buffer, { cue, loudness: LOUDNESS[cue.sound] }) : nothing;
  };
  return (cue) => {
    const context = engine.context();
    if (!context || !isOn()) {
      return nothing;
    }
    let hush = nothing;
    const giveUp = whenRunning(context, now, () => {
      hush = playIn(context, cue);
    });
    return () => {
      giveUp();
      hush();
    };
  };
};
