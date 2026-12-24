import { setTimeout as wait } from 'node:timers/promises';
import type { Page } from 'puppeteer-core';

const LONGEST_CHANGE = 5000;
const LONGEST_RELEASE = 2000;
const SHORTEST_LOOP = 30;

export interface Heard {
  readonly loops: string;
  readonly starts: number;
  readonly most: number;
  readonly sounds: number;
  readonly playing: number;
}

const listen = (): void => {
  const loops = new Map<AudioNode, { readonly context: BaseAudioContext; readonly seconds: number }>();
  let starts = 0;
  let sounds = 0;
  const playing = new Set<AudioNode>();
  let most = 0;
  const report = (): void => {
    const heard = [...loops.values()].filter(({ context }) => context.state === 'running');
    most = Math.max(most, heard.length);
    const lengths = heard.map(({ seconds }) => Math.round(seconds)).join(' ');
    Object.assign(document.documentElement.dataset, { loops: lengths, starts, most, sounds, playing: playing.size });
  };
  const hear = (source: AudioScheduledSourceNode): void => {
    if (source instanceof AudioBufferSourceNode && source.loop) {
      starts += 1;
      loops.set(source, { context: source.context, seconds: source.buffer?.duration ?? 0 });
    } else {
      sounds += 1;
      playing.add(source);
    }
    source.addEventListener('ended', () => {
      loops.delete(source);
      playing.delete(source);
      report();
    });
    report();
  };
  const follow =
    <Source extends AudioScheduledSourceNode>(create: () => Source): (() => Source) =>
    () => {
      const source = create();
      const start = source.start.bind(source);
      source.start = (...times: Parameters<Source['start']>) => {
        start(...times);
        hear(source);
      };
      return source;
    };
  globalThis.AudioContext = new Proxy(AudioContext, {
    construct: (Context) => {
      const context = new Context();
      context.createBufferSource = follow(context.createBufferSource.bind(context));
      context.createOscillator = follow(context.createOscillator.bind(context));
      context.addEventListener('statechange', report);
      return context;
    },
  });
};

export const recordLoops = async (page: Page): Promise<void> => {
  await page.evaluateOnNewDocument(listen);
};

export const heardIn = async (page: Page): Promise<Heard> =>
  page.evaluate(() => {
    const { loops = '', starts, most, sounds, playing } = document.documentElement.dataset;
    return {
      loops,
      starts: Number(starts ?? 0),
      most: Number(most ?? 0),
      sounds: Number(sounds ?? 0),
      playing: Number(playing ?? 0),
    };
  });

export const hears = async (
  page: Page,
  isRight: (heard: Heard) => boolean,
  left = LONGEST_CHANGE
): Promise<boolean> => {
  if (isRight(await heardIn(page))) {
    return true;
  }
  await wait(50);
  return left > 0 && hears(page, isRight, left - 50);
};

const decodedLoops = async (page: Page): Promise<number> => {
  const prototype = await page.evaluateHandle(() => AudioBuffer.prototype);
  const buffers = await page.queryObjects(prototype);
  const count = await buffers.evaluate(
    (all, shortest) => all.filter(({ duration }) => duration > shortest).length,
    SHORTEST_LOOP
  );
  await buffers.dispose();
  return count;
};

export const keepsDecoded = async (page: Page, count: number, left = LONGEST_RELEASE): Promise<boolean> => {
  if ((await decodedLoops(page)) === count) {
    return true;
  }
  await wait(250);
  return left > 0 && keepsDecoded(page, count, left - 250);
};
