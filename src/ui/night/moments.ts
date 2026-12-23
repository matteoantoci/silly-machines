import { onSettled } from 'solid-js';

export const after = (seconds: number, run: () => void): void =>
  onSettled(() => {
    const timer = setTimeout(run, seconds * 1000);
    return () => clearTimeout(timer);
  });
