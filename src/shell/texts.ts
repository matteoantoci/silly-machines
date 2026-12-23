export type Texts = Pick<Storage, 'getItem' | 'setItem'>;

export const browserTexts: Texts = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, text) => localStorage.setItem(key, text),
};

export const readRecord = (storage: Texts, key: string): unknown => {
  try {
    const record: unknown = JSON.parse(storage.getItem(key) ?? 'null');
    return record;
  } catch {
    return null;
  }
};

export const writeRecord = (storage: Texts, key: string, record: { readonly version: number }): boolean => {
  try {
    storage.setItem(key, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
};
