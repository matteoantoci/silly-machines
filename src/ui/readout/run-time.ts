export interface RunTimes {
  readonly last: number;
  readonly longest: number;
}

let times: RunTimes | null = null;

export const recordRunTime = (start: number): void => {
  const last = performance.now() - start;
  times = { last, longest: Math.max(last, times?.longest ?? 0) };
};

export const readRunTimes = (): RunTimes | null => times;
