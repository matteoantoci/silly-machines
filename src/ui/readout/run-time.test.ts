import { afterEach, expect, test, vi } from 'vitest';
import { readRunTimes, recordRunTime } from './run-time';

afterEach(() => vi.restoreAllMocks());

test('many runs keep only the last and the longest time', () => {
  expect(readRunTimes()).toBeNull();
  const now = vi.spyOn(performance, 'now');
  for (const time of [20, 45, 30]) {
    now.mockReturnValue(1000 + time);
    recordRunTime(1000);
  }

  expect(readRunTimes()).toEqual({ last: 30, longest: 45 });
  expect(performance.getEntriesByType('measure')).toEqual([]);
});
