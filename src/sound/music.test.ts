import { beforeEach, describe, expect, test } from 'vitest';
import { createMusic, type Music } from './music';
import { openPhone, settle, type FakeContext, type FakeNode, type FakePhone } from './test/fakes';

const LOOPS = {
  workshop: { file: 'music/workshop.m4a', start: 0.5, end: 60.5 },
  castle: { file: 'music/castle.m4a', start: 0.25, end: 70.25 },
} as const;

const WHILE_BUILDING = 0.2512;
const DURING_A_RUN = 0.1122;

let phone: FakePhone;
let music: Music;
let downloads: string[] = [];
let isOnline = true;
let isOn = true;

const open = (): void => {
  phone = openPhone({
    download: (file) => {
      downloads.push(file);
      return isOnline ? Promise.resolve(new ArrayBuffer(8)) : Promise.reject(new Error('no network'));
    },
  });
  music = createMusic({
    engine: phone.engine,
    loops: LOOPS,
    isOn: () => isOn,
  });
};

const endFade = async (): Promise<void> => {
  for (const { state, sources } of phone.contexts) {
    const fading = sources.filter(
      ({ stoppedAt, hasEnded }) => state === 'running' && stoppedAt !== undefined && !hasEnded
    );
    fading.forEach((source) => source.end());
  }
  await settle();
};

const sourcesOf = (index: number): readonly FakeNode[] => phone.contexts[index]?.sources ?? [];
const loopOf = ({ loopStart }: FakeNode): string => (loopStart === LOOPS.workshop.start ? 'workshop' : 'castle');
const heard = ({ sources }: FakeContext): readonly string[] => sources.filter(({ hasEnded }) => !hasEnded).map(loopOf);
const playing = (): readonly string[] => phone.contexts.filter(({ state }) => state === 'running').flatMap(heard);
const fadeOf = (source: FakeNode): FakeNode => source.outputs[0] as FakeNode;
const volumeOf = (source: FakeNode): FakeNode => fadeOf(source).outputs[0] as FakeNode;

const startWorkshop = async (): Promise<FakeNode> => {
  music.play('workshop');
  await settle();
  phone.tap();
  return sourcesOf(0)[0]!;
};

beforeEach(() => {
  downloads = [];
  isOnline = true;
  isOn = true;
  open();
});

describe('the first tap', () => {
  test('starts the loop of the workshop, between its loop points, with a fade', async () => {
    music.play('workshop');
    await settle();

    expect(phone.contexts).toEqual([]);

    phone.tap();
    const [source, ...others] = sourcesOf(0);

    expect(others).toEqual([]);
    expect(source).toMatchObject({ loop: true, loopStart: 0.5, loopEnd: 60.5, startedAt: 5, offset: 0.5 });
    expect(fadeOf(source!).gain.value).toBe(0);
    expect(fadeOf(source!).gain.ramps.at(-1)?.[0]).toBe(1);
  });

  test('does not wait for a loop that is not ready: the loop starts later', async () => {
    music.play('workshop');
    phone.tap();

    expect(playing()).toEqual([]);

    await settle();

    expect(playing()).toEqual(['workshop']);
  });

  test('tries a loop again after a failed load', async () => {
    isOnline = false;
    music.play('workshop');
    await settle();
    isOnline = true;
    phone.tap();
    await settle();

    expect(playing()).toEqual(['workshop']);
  });
});

describe('a change of place', () => {
  test('starts the new loop only after the old one really ended', async () => {
    const workshop = await startWorkshop();
    music.play('castle');
    await settle();

    expect(fadeOf(workshop).gain.ramps.at(-1)).toEqual([0, workshop.stoppedAt]);
    expect(workshop.stoppedAt).toBeCloseTo(5.6);
    expect(playing()).toEqual(['workshop']);
    expect(downloads).toEqual(['music/workshop.m4a']);

    await endFade();

    expect(downloads).toEqual(['music/workshop.m4a', 'music/castle.m4a']);
    expect(playing()).toEqual(['castle']);
  });

  test('plays the old loop again when she comes back during the fade', async () => {
    await startWorkshop();
    music.play('castle');
    music.play('workshop');

    expect(sourcesOf(0)).toHaveLength(1);

    await endFade();

    expect(playing()).toEqual(['workshop']);
    expect(downloads).toHaveLength(1);
  });

  test('keeps the same loop between two levels of a place', async () => {
    await startWorkshop();
    music.play('workshop');
    phone.tap();
    await settle();

    expect(sourcesOf(0)).toHaveLength(1);
    expect(playing()).toEqual(['workshop']);
  });

  test('plays only the last place after quick changes', async () => {
    await startWorkshop();
    music.play('castle');
    await endFade();
    music.play('workshop');
    music.play('castle');
    music.play('workshop');
    await endFade();

    expect(playing()).toEqual(['workshop']);
  });

  test('during a load drops the old loop and loads the new one', async () => {
    music.play('workshop');
    music.play('castle');
    await settle();
    phone.tap();

    expect(playing()).toEqual(['castle']);
  });

  test('is silent in a place that has no loop yet', async () => {
    await startWorkshop();
    music.play('farm');
    await endFade();

    expect(playing()).toEqual([]);
  });
});

describe('a run', () => {
  test('turns the music down softly, and up again after it', async () => {
    const { gain } = volumeOf(await startWorkshop());

    expect(gain.value).toBeCloseTo(WHILE_BUILDING, 3);

    music.setRunning(true);
    music.setRunning(false);

    expect(gain.targets.map(({ value }) => value)).toEqual([
      expect.closeTo(DURING_A_RUN, 3),
      expect.closeTo(WHILE_BUILDING, 3),
    ]);
  });

  test('has quiet music also when the loop starts during the run', async () => {
    music.setRunning(true);

    expect(volumeOf(await startWorkshop()).gain.value).toBeCloseTo(DURING_A_RUN, 3);
  });
});

describe('the background', () => {
  test('starts the loop again in the next tap, in the new context', async () => {
    await startWorkshop();
    phone.show('hidden');
    phone.show('visible');
    await settle();

    expect(playing()).toEqual([]);

    phone.tap();

    expect(phone.contexts).toHaveLength(2);
    expect(playing()).toEqual(['workshop']);
    expect(downloads).toHaveLength(1);
  });
});

describe('a context that is lost during a fade', () => {
  test('does not hold back the new loop after the next tap', async () => {
    await startWorkshop();
    music.play('castle');
    phone.show('hidden');
    phone.show('visible');
    await settle();

    expect(playing()).toEqual([]);

    phone.tap();
    await settle();

    expect(phone.contexts).toHaveLength(2);
    expect(playing()).toEqual(['castle']);
  });

  test('before the change of place does not hold back the new loop', async () => {
    await startWorkshop();
    phone.show('hidden');
    phone.show('visible');
    music.play('castle');
    await settle();
    phone.tap();
    await settle();

    expect(playing()).toEqual(['castle']);
  });

  test('goes on with the fade when the same context comes back', async () => {
    await startWorkshop();
    music.play('castle');
    await phone.contexts[0]!.change('suspended');
    phone.tap();
    await settle();

    expect(phone.contexts).toHaveLength(1);
    expect(playing()).toEqual(['workshop']);

    await endFade();

    expect(playing()).toEqual(['castle']);
  });
});

describe('the music switch', () => {
  test('that goes off and on during the fade starts the loop again, one time', async () => {
    await startWorkshop();
    isOn = false;
    music.update();
    isOn = true;
    music.update();

    expect(sourcesOf(0)).toHaveLength(1);

    await endFade();

    expect(playing()).toEqual(['workshop']);
  });

  test('stops the loop, loads nothing while it is off, and starts the loop again', async () => {
    const workshop = await startWorkshop();
    isOn = false;
    music.update();
    await endFade();
    music.play('castle');
    phone.tap();
    await settle();

    expect(workshop.stoppedAt).toBeDefined();
    expect(playing()).toEqual([]);
    expect(downloads).toHaveLength(1);

    isOn = true;
    music.update();
    await settle();

    expect(playing()).toEqual(['castle']);
  });
});

describe('the night', () => {
  test('that starts during a change of place starts no new loop', async () => {
    await startWorkshop();
    music.play('castle');
    music.sleep();
    await endFade();

    expect(playing()).toEqual([]);
    expect(downloads).toHaveLength(1);
  });

  test('fades the music out and stays silent, also after a tap or a change of place', async () => {
    const workshop = await startWorkshop();
    music.sleep();
    await endFade();
    music.play('castle');
    phone.show('hidden');
    phone.show('visible');
    phone.tap();
    await endFade();

    expect(workshop.stoppedAt).toBeDefined();
    expect(playing()).toEqual([]);
    expect(downloads).toHaveLength(1);
  });

  test('changes nothing when it ends while the music is awake', async () => {
    music.play('castle');
    await settle();
    phone.tap();
    music.wake();
    await settle();

    expect(playing()).toEqual(['castle']);
  });

  test('ends with the loop of the workshop', async () => {
    music.play('castle');
    await settle();
    phone.tap();
    music.sleep();
    await endFade();
    music.wake();
    await settle();

    expect(playing()).toEqual(['workshop']);
  });
});
