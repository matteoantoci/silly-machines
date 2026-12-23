type Report = (error: unknown) => void;

export const toTheConsole: Report = (error) => reportError(error);

export const inBackground = (task: () => Promise<unknown>, report = toTheConsole): void => {
  // oxlint-disable-next-line promise/prefer-await-to-then
  task().catch(report);
};
