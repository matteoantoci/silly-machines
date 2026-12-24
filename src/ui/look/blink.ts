import { along } from '../../model/ease';

export const BLINK_SECONDS = 0.26;

export const blinkAt = (since: number): number =>
  along(since, [
    [0, 0],
    [0.08, 1],
    [0.13, 1],
    [BLINK_SECONDS, 0],
  ]);
