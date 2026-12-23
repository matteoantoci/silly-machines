const RUN = 'run';

export const recordRunTime = (start: number): void => {
  performance.measure(RUN, { start });
};

export const readRunTimes = (): readonly number[] =>
  performance.getEntriesByName(RUN, 'measure').map(({ duration }) => duration);
