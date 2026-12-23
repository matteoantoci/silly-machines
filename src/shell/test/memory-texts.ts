import type { Texts } from '../texts';

export const memoryTexts = (texts: Map<string, string>): Texts => ({
  getItem: (key) => texts.get(key) ?? null,
  setItem: (key, text) => {
    texts.set(key, text);
  },
});
