import { createEngine, type AudioHost, type Engine } from '../engine';

type Change = readonly [value: number, at: number];

class FakeParam {
  value = 1;
  readonly targets: { value: number; at: number }[] = [];
  readonly ramps: Change[] = [];

  setValueAtTime(value: number): void {
    this.value = value;
  }

  exponentialRampToValueAtTime(): void {}

  linearRampToValueAtTime(value: number, at: number): void {
    this.ramps.push([value, at]);
  }

  cancelScheduledValues(): void {}

  setTargetAtTime(value: number, at: number): void {
    this.targets.push({ value, at });
  }
}

export class FakeNode extends EventTarget {
  readonly outputs: unknown[] = [];
  readonly gain = new FakeParam();
  readonly frequency = new FakeParam();
  readonly playbackRate = new FakeParam();
  readonly threshold = new FakeParam();
  readonly knee = new FakeParam();
  readonly ratio = new FakeParam();
  readonly attack = new FakeParam();
  readonly release = new FakeParam();
  buffer: unknown = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  startedAt: number | undefined;
  offset: number | undefined;
  stoppedAt: number | undefined;
  hasEnded = false;

  connect(node: unknown): unknown {
    this.outputs.push(node);
    return node;
  }

  start(at: number, offset?: number): void {
    this.startedAt = at;
    this.offset = offset;
  }

  stop(at: number): void {
    this.stoppedAt = at;
  }

  end(): void {
    this.hasEnded = true;
    this.dispatchEvent(new Event('ended'));
  }
}

export class FakeContext extends EventTarget {
  state: AudioContextState = 'suspended';
  currentTime = 5;
  readonly destination = new FakeNode();
  readonly sources: FakeNode[] = [];
  readonly tones: FakeNode[] = [];
  readonly #resumesAtOnce: boolean;

  constructor(resumesAtOnce: boolean) {
    super();
    this.#resumesAtOnce = resumesAtOnce;
  }

  createGain(): FakeNode {
    return new FakeNode();
  }

  createDynamicsCompressor(): FakeNode {
    return new FakeNode();
  }

  createBufferSource(): FakeNode {
    const source = new FakeNode();
    this.sources.push(source);
    return source;
  }

  createOscillator(): FakeNode {
    const tone = new FakeNode();
    this.tones.push(tone);
    return tone;
  }

  change(state: AudioContextState): Promise<void> {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
    return Promise.resolve();
  }

  resume(): Promise<void> {
    return this.#resumesAtOnce ? this.change('running') : Promise.resolve();
  }

  suspend(): Promise<void> {
    return this.change('suspended');
  }

  close(): Promise<void> {
    return this.change('closed');
  }
}

class FakePage extends EventTarget {
  visibilityState: DocumentVisibilityState = 'visible';
}

export interface FakePhone {
  readonly engine: Engine;
  readonly contexts: readonly FakeContext[];
  readonly tap: () => void;
  readonly show: (state: DocumentVisibilityState) => void;
}

export interface PhoneOptions {
  readonly resumesAtOnce?: boolean;
  readonly download?: AudioHost['download'];
}

const noData = (): Promise<ArrayBuffer> => Promise.resolve(new ArrayBuffer(8));

export const openPhone = ({ resumesAtOnce = true, download = noData }: PhoneOptions = {}): FakePhone => {
  const contexts: FakeContext[] = [];
  const page = new FakePage();
  const engine = createEngine({
    page,
    window: new EventTarget(),
    session: undefined,
    openContext: () => {
      const context = new FakeContext(resumesAtOnce);
      contexts.push(context);
      return context as unknown as AudioContext;
    },
    openDecoder: () => ({ decodeAudioData: () => Promise.resolve({} as AudioBuffer) }),
    download,
  });
  return {
    engine,
    contexts,
    tap: () => {
      page.dispatchEvent(new Event('pointerdown'));
      page.dispatchEvent(new Event('pointerup'));
    },
    show: (state) => {
      page.visibilityState = state;
      page.dispatchEvent(new Event('visibilitychange'));
    },
  };
};

export const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
