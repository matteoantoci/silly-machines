import { beforeEach, describe, expect, test, vi } from 'vitest';
import credits from '../credits.json';
import { createCuePlayer, SOUND_FILES } from './cues';
import { LOOPS } from './loops';
import { openPhone, settle, type FakeNode, type FakePhone, type PhoneOptions } from './test/fakes';
import type { PlayCue } from '../model/cue';
import type { AudioHost } from './engine';

const inTheBuild = (paths: readonly string[]): string[] =>
  paths.map((path) => path.slice('/public/'.length)).toSorted();

const shipped = inTheBuild(Object.keys(import.meta.glob('/public/sounds/*')));

let clock = 0;
let isOn = true;

const openWith = async (options: PhoneOptions): Promise<FakePhone & { play: PlayCue }> => {
  const phone = openPhone(options);
  await Promise.allSettled(SOUND_FILES.map((file) => phone.engine.load(file)));
  return { ...phone, play: createCuePlayer({ engine: phone.engine, now: () => clock, isOn: () => isOn }) };
};

const open = (): ReturnType<typeof openWith> => openWith({});

beforeEach(() => {
  clock = 0;
  isOn = true;
});

describe('the sound files', () => {
  test('are all shipped, and each one has a CC0 source', () => {
    const credited = credits.entries.filter(({ licence }) => licence === 'CC0-1.0').flatMap(({ files }) => files);

    expect(SOUND_FILES.toSorted()).toEqual(shipped);
    expect(credited).toEqual(expect.arrayContaining(shipped));
  });
});

test('the loop files are all shipped', () => {
  const files = Object.values(LOOPS).map(({ file }) => file);

  expect(files.toSorted()).toEqual(inTheBuild(Object.keys(import.meta.glob('/public/music/*'))));
});

describe('a cue', () => {
  test('is silent before the first tap', async () => {
    const { play, contexts } = await open();

    play({ at: 0, sound: 'thud' });

    expect(contexts).toEqual([]);
  });

  test('plays with its rate and its gain, and fades out after its seconds', async () => {
    const { play, tap, contexts } = await open();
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

  test('starts later when it has a delay', async () => {
    const { play, tap, contexts } = await open();
    tap();

    play({ at: 0, sound: 'place', delay: 0.25 });

    expect(contexts[0]!.sources[0]!.startedAt).toBe(5.25);
  });

  test('stops when the scene asks for it, also before it starts', async () => {
    const { play, tap, contexts } = await openWith({ resumesAtOnce: false });
    tap();
    const [context] = contexts;
    const hushTheYawn = play({ at: 0, sound: 'yawn' });
    play({ at: 0, sound: 'snore' });
    hushTheYawn();
    await context!.change('running');

    expect(context!.sources).toHaveLength(1);

    const hush = play({ at: 0, sound: 'snore' });
    hush();

    expect(context!.sources.map(({ stoppedAt }) => stoppedAt)).toEqual([undefined, 5.1]);
  });

  test('pops with no file', async () => {
    const { play, tap, contexts } = await open();
    tap();

    play({ at: 0, sound: 'pop' });

    expect(contexts[0]!.tones).toHaveLength(1);
    expect(contexts[0]!.sources).toEqual([]);
  });

  test('is silent while the sounds are off', async () => {
    const { play, tap, contexts } = await open();
    tap();
    isOn = false;

    play({ at: 0, sound: 'thud' });
    play({ at: 0, sound: 'pop' });

    expect([...contexts[0]!.sources, ...contexts[0]!.tones]).toEqual([]);

    isOn = true;
    play({ at: 0, sound: 'thud' });

    expect(contexts[0]!.sources).toHaveLength(1);
  });

  test.each([
    ['plays when the sound starts just after the tap', 0.1, 1],
    ['does not play when the sound starts too late', 0.4, 0],
  ])('%s', async (_, seconds, count) => {
    const { play, tap, contexts } = await openWith({ resumesAtOnce: false });
    tap();
    play({ at: 0, sound: 'click' });

    clock = seconds;
    await contexts[0]!.change('running');

    expect(contexts[0]!.sources).toHaveLength(count);
  });

  test('plays at the next try when its file failed to load', async () => {
    const download = vi.fn<AudioHost['download']>().mockResolvedValue(new ArrayBuffer(8));
    for (const file of SOUND_FILES) {
      download.mockRejectedValueOnce(new Error(`${file}: no network`));
    }
    const { play, tap, contexts } = await openWith({ download });
    tap();
    play({ at: 0, sound: 'thud' });
    await settle();
    play({ at: 0, sound: 'thud' });

    expect(contexts[0]!.sources).toHaveLength(1);
  });
});

describe('the background', () => {
  test('stops the sound, and the next tap gives a new one', async () => {
    const { play, tap, show, contexts } = await open();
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
