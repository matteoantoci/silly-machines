const started = new WeakSet<Promise<void>>();

const ignoreFailure = async (task: () => Promise<unknown>): Promise<void> => {
  try {
    await task();
  } catch {
    return;
  }
};

export const inBackground = (task: () => Promise<unknown>): void => {
  started.add(ignoreFailure(task));
};
