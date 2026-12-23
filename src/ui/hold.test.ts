import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createHold } from './hold';

const THUMB = 1;
const OTHER_FINGER = 2;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const holdFor3Seconds = () => {
  const onHold = vi.fn<() => void>();
  return { onHold, hold: createHold(3000, onHold) };
};

test('a hold works after its full time, and only once', () => {
  const { hold, onHold } = holdFor3Seconds();
  hold.press(THUMB);
  vi.advanceTimersByTime(2999);
  expect(onHold).not.toHaveBeenCalled();
  vi.advanceTimersByTime(10_000);
  expect(onHold).toHaveBeenCalledTimes(1);
});

test('two short presses are not a hold', () => {
  const { hold, onHold } = holdFor3Seconds();
  hold.press(THUMB);
  vi.advanceTimersByTime(2000);
  hold.lift(THUMB);
  hold.press(THUMB);
  vi.advanceTimersByTime(2000);
  hold.lift(THUMB);
  vi.advanceTimersByTime(10_000);
  expect(onHold).not.toHaveBeenCalled();
});

test('a second finger does not start, stop or shorten the hold', () => {
  const { hold, onHold } = holdFor3Seconds();
  hold.press(THUMB);
  vi.advanceTimersByTime(1000);
  hold.press(OTHER_FINGER);
  hold.lift(OTHER_FINGER);
  vi.advanceTimersByTime(1999);
  expect(onHold).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(onHold).toHaveBeenCalledTimes(1);
});

test('a screen that goes away ends its hold', () => {
  const { hold, onHold } = holdFor3Seconds();
  hold.press(THUMB);
  hold.stop();
  vi.advanceTimersByTime(10_000);
  expect(onHold).not.toHaveBeenCalled();
});
