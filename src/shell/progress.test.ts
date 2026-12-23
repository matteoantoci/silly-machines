import { expect, test } from 'vitest';
import { sampleLevel } from '../model/check/sample-level';
import { finishLevel, FRESH_PROGRESS, placeParts } from '../model/progress';
import { openProgress } from './progress';
import type { Texts } from './texts';

const KEY = 'silly-machines:progress';

const memory = (text: string | null) => {
  const texts = new Map(text === null ? [] : [[KEY, text]]);
  const storage: Texts = {
    getItem: (key) => texts.get(key) ?? null,
    setItem: (key, value) => {
      texts.set(key, value);
    },
  };
  return { texts, storage };
};

const refuse = (): never => {
  throw new Error('blocked');
};

const open = (storage: Texts) => openProgress(storage, [sampleLevel]);

test('each change is stored, and the next start reads it', () => {
  const { texts, storage } = memory(null);
  const store = open(storage);
  expect(store.change(placeParts(store.now(), 'castle-1', ['cheese']))).toBe(true);
  store.change(finishLevel(store.now(), 'castle-1'));

  expect([...texts.keys()]).toEqual([KEY]);
  expect(open(storage).now()).toEqual({
    finished: ['castle-1'],
    placements: { 'castle-1': ['cheese'] },
    seenParts: [],
  });
});

test.each([null, '', '{"version":1', '[]', '{"version":1}'])('the record %j gives a fresh progress', (text) => {
  expect(open(memory(text).storage).now()).toEqual(FRESH_PROGRESS);
});

test('a blocked storage does not stop the game', () => {
  const store = open({ getItem: refuse, setItem: refuse });
  const isStored = store.change(finishLevel(store.now(), 'castle-1'));

  expect(isStored).toBe(false);
  expect(store.now().finished).toEqual(['castle-1']);
});

test('a save writes again what a full storage refused', () => {
  const { texts, storage } = memory(null);
  const phone = { getItem: storage.getItem, setItem: refuse as Texts['setItem'] };
  const store = open(phone);
  store.change(finishLevel(store.now(), 'castle-1'));
  phone.setItem = storage.setItem;
  store.save();

  expect(texts.get(KEY)).toContain('castle-1');
});
