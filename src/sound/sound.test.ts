import { beforeEach, describe, expect, test } from 'vitest';
import credits from '../credits.json';
import { createCuePlayer, SOUND_FILES } from './cues';
import { createEngine } from './engine';
import type { Cue } from '../model/cue';

const shipped = Object.keys(import.meta.glob('/public/sounds/*')).map((path) => path.slice('/public/'.length));

class FakeParam {
  value = 1;
  readonly targets: { value: number; at: number }[] = [];

  setValueAtTime(value: number): void {
    this.value = value;
  }

  exponentialRampToValueAtTime(): void {}

  setTargetAtTime(value: number, at: number): void {
    this.targets.push({ value, at });
  }
}

class FakeNode {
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
  startedAt: number | undefined;
  stoppedAt: number | undefined;

  connect(node: unknown): unknown {
    this.outputs.push(node);
    return node;
  }

  start(at: number): void {
    this.startedAt = at;
  }

  stop(at: number): void {
    this.stoppedAt = at;
  }
}

class FakeContext extends EventTarget {
  state: AudioContextState = 'suspended';
  currentTime = 5;
  readonly destination = new FakeNode();
  readonly sources: FakeNode[] = [];
  readonly tones: FakeNode[] = [];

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
    return resumesAtOnce ? this.change('running') : Promise.resolve();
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

let resumesAtOnce = true;
let contexts: FakeContext[] = [];
let page = new FakePage();
let failures = 0;
let clock = 0;

const open = async (): Promise<(cue: Cue) => void> => {
  const engine = createEngine({
    page,
    window: new EventTarget(),
    session: undefined,
    openContext: () => {
      const context = new FakeContext();
      contexts.push(context);
      return context as unknown as AudioContext;
    },
    openDecoder: () => ({ decodeAudioData: () => Promise.resolve({} as AudioBuffer) }),
    download: () => {
      failures -= 1;
      return failures >= 0 ? Promise.reject(new Error('no network')) : Promise.resolve(new ArrayBuffer(8));
    },
  });
  await Promise.allSettled(SOUND_FILES.map((file) => engine.load(file)));
  return createCuePlayer(engine, () => clock);
};

const tap = (): void => {
  page.dispatchEvent(new Event('pointerdown'));
  page.dispatchEvent(new Event('pointerup'));
};

const show = (state: DocumentVisibilityState): void => {
  page.visibilityState = state;
  page.dispatchEvent(new Event('visibilitychange'));
};

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  resumesAtOnce = true;
  contexts = [];
  page = new FakePage();
  failures = 0;
  clock = 0;
});

describe('the sound files', () => {
  test('are all shipped, and each one has a CC0 source', () => {
    const credited = credits.entries.filter(({ licence }) => licence === 'CC0-1.0').flatMap(({ files }) => files);

    expect(SOUND_FILES.toSorted()).toEqual(shipped.toSorted());
    expect(credited.toSorted()).toEqual(shipped.toSorted());
  });
});

describe('a cue', () => {
  test('is silent before the first tap', async () => {
    const play = await open();

    play({ at: 0, sound: 'thud' });

    expect(contexts).toEqual([]);
  });

  test('plays with its rate and its gain, and fades out after its seconds', async () => {
    const play = await open();
    tap();

    play({ at: 0, sound: 'fan', rate: 1.5, gain: 0.5, seconds: 2 });

    const source = contexts[0]!.sources[0]!;
    const volume = source.outputs[0] as FakeNode;

    expect(source.playbackRate.value).toBe(1.5);
    expect(source.startedAt).toBe(5);
    expect(volume.gain.value).toBeCloseTo(0.11);
    expect(volume.gain.targets).toEqual([{ value: 0, at: 6.88 }]);
    expect(source.stoppedAt).toBeCloseTo(7.12);
  });

  test('pops with no file', async () => {
    const play = await open();
    tap();

    play({ at: 0, sound: 'pop' });

    expect(contexts[0]!.tones).toHaveLength(1);
    expect(contexts[0]!.sources).toEqual([]);
  });

  test.each([
    ['plays when the sound starts just after the tap', 0.1, 1],
    ['does not play when the sound starts too late', 0.4, 0],
  ])('%s', async (_, seconds, count) => {
    resumesAtOnce = false;
    const play = await open();
    tap();
    play({ at: 0, sound: 'click' });

    clock = seconds;
    await contexts[0]!.change('running');

    expect(contexts[0]!.sources).toHaveLength(count);
  });

  test('plays at the next try when its file failed to load', async () => {
    failures = SOUND_FILES.length;
    const play = await open();
    tap();
    play({ at: 0, sound: 'thud' });
    await settle();
    play({ at: 0, sound: 'thud' });

    expect(contexts[0]!.sources).toHaveLength(1);
  });
});

describe('the background', () => {
  test('stops the sound, and the next tap gives a new one', async () => {
    const play = await open();
    tap();
    show('hidden');

    expect(contexts[0]!.state).toBe('suspended');

    show('visible');
    play({ at: 0, sound: 'thud' });

    expect(contexts[0]!.sources).toEqual([]);

    tap();
    play({ at: 0, sound: 'thud' });

    expect(contexts.map(({ state }) => state)).toEqual(['closed', 'running']);
    expect(contexts[1]!.sources).toHaveLength(1);
  });
});
