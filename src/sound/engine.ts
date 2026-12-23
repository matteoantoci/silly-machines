import { inBackground } from '../background';

export interface AudioHost {
  readonly page: EventTarget & { readonly visibilityState: DocumentVisibilityState };
  readonly window: EventTarget;
  readonly session: { type: string } | undefined;
  readonly openContext: () => AudioContext;
  readonly openDecoder: () => Pick<BaseAudioContext, 'decodeAudioData'>;
  readonly download: (file: string) => Promise<ArrayBuffer>;
}

export interface Engine {
  readonly context: () => AudioContext | undefined;
  readonly onTap: (listener: () => void) => void;
  readonly decode: (file: string) => Promise<AudioBuffer>;
  readonly load: (file: string) => Promise<AudioBuffer>;
  readonly ready: (file: string) => AudioBuffer | undefined;
}

const PLAY_WITH_THE_SILENT_SWITCH_ON = { type: 'playback' } as const;

const done = async (decode: Promise<AudioBuffer>): Promise<void> => {
  await Promise.allSettled([decode]);
};

const createLibrary = ({ openDecoder, download }: AudioHost): Pick<Engine, 'decode' | 'load' | 'ready'> => {
  const loading = new Map<string, Promise<AudioBuffer>>();
  const decoded = new Map<string, AudioBuffer>();
  let decoder: ReturnType<AudioHost['openDecoder']> | undefined;
  let lastDecode = Promise.resolve();

  const decodeAfter = async (before: Promise<void>, data: ArrayBuffer): Promise<AudioBuffer> => {
    await before;
    decoder ??= openDecoder();
    return decoder.decodeAudioData(data);
  };
  const decode = async (file: string): Promise<AudioBuffer> => {
    const data = await download(file);
    const buffer = decodeAfter(lastDecode, data);
    lastDecode = done(buffer);
    return buffer;
  };
  const keep = async (file: string): Promise<AudioBuffer> => {
    const buffer = await decode(file);
    decoded.set(file, buffer);
    return buffer;
  };
  const load = async (file: string): Promise<AudioBuffer> => {
    const clip = loading.get(file) ?? keep(file);
    loading.set(file, clip);
    try {
      return await clip;
    } catch (error) {
      loading.delete(file);
      throw error;
    }
  };
  return {
    decode,
    load,
    ready: (file) => {
      const buffer = decoded.get(file);
      if (!buffer) {
        inBackground(() => load(file));
      }
      return buffer;
    },
  };
};

export const createEngine = (host: AudioHost): Engine => {
  const { page, window, session, openContext } = host;
  let context: AudioContext | undefined;
  let isStale = false;
  const tapListeners: (() => void)[] = [];

  const open = (): AudioContext => {
    Object.assign(session ?? {}, PLAY_WITH_THE_SILENT_SWITCH_ON);
    return openContext();
  };
  const unlock = (): void => {
    const old = context;
    if (old && isStale) {
      inBackground(() => old.close());
      context = undefined;
    }
    isStale = false;
    const current = context ?? open();
    context = current;
    if (current.state !== 'running') {
      inBackground(() => current.resume());
    }
    for (const listener of tapListeners) {
      listener();
    }
  };
  const goSilent = (): void => {
    const old = context;
    isStale = old !== undefined;
    if (old && page.visibilityState === 'hidden') {
      inBackground(() => old.suspend());
    }
  };

  Object.assign(session ?? {}, PLAY_WITH_THE_SILENT_SWITCH_ON);
  page.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  page.addEventListener('pointerup', unlock, { capture: true, passive: true });
  page.addEventListener('visibilitychange', goSilent);
  window.addEventListener('pageshow', (event) => {
    if ('persisted' in event && event.persisted === true) {
      goSilent();
    }
  });
  return {
    context: () => (isStale ? undefined : context),
    onTap: (listener) => {
      tapListeners.push(listener);
    },
    ...createLibrary(host),
  };
};
