const SLOW = 25;
const IN_THE_BACKGROUND = 500;
const REPORT_EVERY = 1000;

export interface FrameReport {
  readonly fps: number;
  readonly count: number;
  readonly slow: number;
  readonly longest: number;
}

export const watchFrames = (onReport: (report: FrameReport) => void): (() => void) => {
  let last = performance.now();
  let total = { count: 0, slow: 0, longest: 0 };
  let recent = { count: 0, time: 0 };
  let request = 0;

  const frame = (time: number): void => {
    request = requestAnimationFrame(frame);
    const took = time - last;
    last = time;
    if (took <= 0 || took > IN_THE_BACKGROUND) {
      return;
    }
    const { count, slow, longest } = total;
    total = { count: count + 1, slow: took > SLOW ? slow + 1 : slow, longest: Math.max(longest, took) };
    recent = { count: recent.count + 1, time: recent.time + took };
    if (recent.time >= REPORT_EVERY) {
      onReport({ ...total, fps: (recent.count * 1000) / recent.time });
      recent = { count: 0, time: 0 };
    }
  };
  request = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(request);
};
