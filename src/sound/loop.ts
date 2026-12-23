import { inBackground } from '../background';
import { outputOf } from './output';
import type { Engine } from './engine';

export interface Loop {
  readonly file: string;
  readonly start: number;
  readonly end: number;
}

export interface LoopPlayer {
  readonly update: () => void;
  readonly turnTo: (loudness: Loudness) => void;
}

export interface Loudness {
  readonly gain: number;
  readonly softness: number;
}

interface LoopParts {
  readonly engine: Engine;
  readonly loudness: Loudness;
  readonly wanted: () => Loop | undefined;
  readonly fadeSeconds: () => number;
}

interface Decoded {
  readonly loop: Loop;
  readonly buffer: AudioBuffer;
}

interface Leaving {
  readonly context: AudioContext;
  readonly letGo: () => void;
}

interface Playing {
  readonly context: AudioContext;
  readonly source: AudioBufferSourceNode;
  readonly fade: AudioParam;
  readonly volume: AudioParam;
}

const FADE_IN_SECONDS = 0.8;

const startLoop = (context: AudioContext, { loop, buffer }: Decoded, gain: number): Playing => {
  const now = context.currentTime;
  const source = context.createBufferSource();
  const fade = context.createGain();
  const volume = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = loop.start;
  source.loopEnd = loop.end;
  fade.gain.setValueAtTime(0, now);
  fade.gain.linearRampToValueAtTime(1, now + FADE_IN_SECONDS);
  volume.gain.value = gain;
  source.connect(fade).connect(volume).connect(outputOf(context));
  source.start(now, loop.start);
  return { context, source, fade: fade.gain, volume: volume.gain };
};

const fadeOut = ({ context, source, fade }: Playing, seconds: number): void => {
  const now = context.currentTime;
  const current = fade.value;
  fade.cancelScheduledValues(now);
  fade.setValueAtTime(current, now);
  fade.linearRampToValueAtTime(0, now + seconds);
  source.stop(now + seconds);
};

const createSpeaker = ({ context: currentContext }: Engine, first: Loudness) => {
  let loudness = first;
  let playing: Playing | undefined;
  let leaving: Leaving | undefined;
  const letGoOfLostContext = (): void => {
    if (leaving && leaving.context !== currentContext()) {
      leaving.letGo();
      leaving = undefined;
    }
  };
  return {
    letGoOfLostContext,
    start: (decoded: Decoded | undefined): void => {
      const context = currentContext();
      if (context && decoded && playing?.context !== context) {
        playing = startLoop(context, decoded, loudness.gain);
      }
    },
    stop: async (seconds: number): Promise<void> => {
      const old = playing;
      playing = undefined;
      if (old) {
        const { promise, resolve } = Promise.withResolvers<void>();
        old.source.addEventListener('ended', () => resolve(), { once: true });
        leaving = { context: old.context, letGo: resolve };
        fadeOut(old, seconds);
        await promise;
      }
    },
    turnTo: (next: Loudness): void => {
      loudness = next;
      playing?.volume.setTargetAtTime(next.gain, playing.context.currentTime, next.softness);
    },
  };
};

export const createLoopPlayer = ({ engine, loudness, wanted, fadeSeconds }: LoopParts): LoopPlayer => {
  const { start, stop, turnTo, letGoOfLostContext } = createSpeaker(engine, loudness);
  let isChanging = false;
  let decoded: Decoded | undefined;

  const swap = async (): Promise<void> => {
    await stop(fadeSeconds());
    const loop = wanted();
    if (decoded?.loop === loop) {
      return;
    }
    decoded = undefined;
    if (loop) {
      decoded = { loop, buffer: await engine.decode(loop.file) };
    }
  };
  const change = async (): Promise<void> => {
    if (decoded?.loop === wanted()) {
      isChanging = false;
      start(decoded);
      return;
    }
    try {
      await swap();
    } catch {
      isChanging = false;
      return;
    }
    await change();
  };
  return {
    turnTo,
    update: () => {
      letGoOfLostContext();
      if (!isChanging) {
        isChanging = true;
        inBackground(change);
      }
    },
  };
};
