import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { BREATH_SECONDS, breathNow } from './breath';
import { createSnores, SNORES } from './snores';

const BREATH = BREATH_SECONDS * 1000;
const hush = vi.fn<() => void>();
const breaths: number[] = [];

const open = () =>
  createSnores(() => {
    breaths.push(breathNow());
    return hush;
  });

beforeEach(() => {
  vi.useFakeTimers({ now: 1234 });
  breaths.length = 0;
  hush.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

test('he snores a few times, each time as he starts to breathe in, and then he is silent', () => {
  open().start();
  vi.advanceTimersByTime(SNORES * BREATH);

  expect(breaths).toHaveLength(SNORES);
  expect(Math.max(...breaths)).toBeLessThan(0.001);

  vi.advanceTimersByTime(20 * BREATH);

  expect(breaths).toHaveLength(SNORES);
});

test('a tap after the silence gives the same number again', () => {
  const snores = open();
  snores.start();
  vi.advanceTimersByTime(10 * BREATH);
  snores.start();
  vi.advanceTimersByTime(10 * BREATH);

  expect(breaths).toHaveLength(2 * SNORES);
});

test('many taps give no second snore in one breath, and no more than the same number after the last tap', () => {
  const snores = open();
  const taps = 40;
  for (let i = 0; i < taps; i += 1) {
    snores.start();
    vi.advanceTimersByTime(BREATH / 10);
  }

  expect(breaths).toHaveLength(taps / 10);

  snores.start();
  vi.advanceTimersByTime(20 * BREATH);

  expect(breaths).toHaveLength(taps / 10 + SNORES);
});

test('a stop ends the snore that plays, and no other one follows', () => {
  const snores = open();
  snores.start();
  vi.advanceTimersByTime(BREATH);
  snores.stop();
  vi.advanceTimersByTime(20 * BREATH);

  expect(breaths).toHaveLength(1);
  expect(hush).toHaveBeenCalledTimes(1);
});
