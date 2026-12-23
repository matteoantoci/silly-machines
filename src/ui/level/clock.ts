const LONGEST_FRAME = 0.1;

export interface FrameClock {
  readonly now: () => number;
  readonly stop: () => void;
}

export const startClock = (onFrame: (now: number) => void): FrameClock => {
  let last = performance.now();
  let now = 0;
  let request = 0;
  const frame = (time: number): void => {
    request = requestAnimationFrame(frame);
    now += Math.min(LONGEST_FRAME, Math.max(0, (time - last) / 1000));
    last = time;
    onFrame(now);
  };
  request = requestAnimationFrame(frame);
  return { now: () => now, stop: () => cancelAnimationFrame(request) };
};
