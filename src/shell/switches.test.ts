import { expect, test } from 'vitest';
import { openSwitch } from './switches';
import type { Texts } from './progress';

const KEY = 'silly-machines:music';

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

test('each switch is on at first, and the next start reads its own record', () => {
  const { texts, storage } = memory(null);

  expect(openSwitch(storage, 'music').isOn()).toBe(true);

  openSwitch(storage, 'music').turn(false);

  expect([...texts.keys()]).toEqual([KEY]);
  expect(openSwitch(storage, 'music').isOn()).toBe(false);
  expect(openSwitch(storage, 'sounds').isOn()).toBe(true);

  openSwitch(storage, 'music').turn(true);

  expect(openSwitch(storage, 'music').isOn()).toBe(true);
});

test.each(['', '{"version":1', '[]', '{"version":1}', '{"version":1,"isOn":"no"}', '{"version":2,"isOn":false}'])(
  'the record %j turns the switch on',
  (text) => {
    expect(openSwitch(memory(text).storage, 'music').isOn()).toBe(true);
  }
);

test('a change reaches the listener, also with a blocked storage', () => {
  const heard: boolean[] = [];
  const music = openSwitch({ getItem: refuse, setItem: refuse }, 'music');
  music.onTurn(() => heard.push(music.isOn()));
  music.turn(false);

  expect(heard).toEqual([false]);
});
