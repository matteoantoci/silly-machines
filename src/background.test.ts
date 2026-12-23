import { expect, test, vi } from 'vitest';
import { inBackground } from './background';

test('a failure in the background is reported', async () => {
  const report = vi.fn<(error: unknown) => void>();
  const failure = new Error('no network');

  inBackground(() => Promise.reject(failure), report);
  await vi.waitFor(() => expect(report).toHaveBeenCalledWith(failure));
});
