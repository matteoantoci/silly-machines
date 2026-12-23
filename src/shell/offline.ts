import { inBackground, toTheConsole } from '../background';
import { STORED_FILES } from '../stored-files';

export type OfflineState =
  | { readonly kind: 'not-stored' }
  | { readonly kind: 'no-list' }
  | { readonly kind: 'not-readable' }
  | { readonly kind: 'not-complete'; readonly missing: number; readonly files: number }
  | { readonly kind: 'complete'; readonly files: number };

export interface Phone {
  readonly worker: () => Promise<'none' | 'starting' | 'active'>;
  readonly listed: () => Promise<readonly string[]>;
  readonly cached: () => Promise<readonly string[]>;
}

const CHECK_AGAIN = 2000;

const readList = async (phone: Phone): Promise<readonly string[]> => {
  try {
    return await phone.listed();
  } catch {
    return [];
  }
};

export const readOfflineState = async (phone: Phone): Promise<OfflineState> => {
  const worker = await phone.worker();
  if (worker === 'none') {
    return { kind: 'not-stored' };
  }
  const listed = await readList(phone);
  if (listed.length === 0) {
    return { kind: 'no-list' };
  }
  const cached = new Set(await phone.cached());
  const missing = listed.filter((url) => !cached.has(url)).length;
  const files = listed.length;
  return missing === 0 && worker === 'active' ? { kind: 'complete', files } : { kind: 'not-complete', missing, files };
};

const isTextList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const readCache = async (name: string): Promise<readonly string[]> => {
  const cache = await caches.open(name);
  const requests = await cache.keys();
  return requests.map(({ url }) => url);
};

const thisPhone: Phone = {
  worker: async () => {
    const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (!registration) {
      return 'none';
    }
    return registration.active ? 'active' : 'starting';
  },
  listed: async () => {
    const folder = new URL(import.meta.env.BASE_URL, window.location.href);
    const response = await fetch(new URL(STORED_FILES, folder), { cache: 'no-store' });
    const list: unknown = await response.json();
    return isTextList(list) ? list.map((file) => new URL(file, folder).href) : [];
  },
  cached: async () => {
    const files = await Promise.all((await caches.keys()).map(readCache));
    return files.flat();
  },
};

const readOrReport = async (phone: Phone, report: typeof toTheConsole): Promise<OfflineState> => {
  try {
    return await readOfflineState(phone);
  } catch (error) {
    report(error);
    return { kind: 'not-readable' };
  }
};

export const watchOfflineState = (
  onState: (state: OfflineState) => void,
  phone = thisPhone,
  report = toTheConsole
): (() => void) => {
  let isWatching = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const check = async (): Promise<void> => {
    const state = await readOrReport(phone, report);
    if (!isWatching) {
      return;
    }
    onState(state);
    if (state.kind !== 'complete') {
      timer = setTimeout(() => inBackground(check), CHECK_AGAIN);
    }
  };
  inBackground(check);
  return () => {
    isWatching = false;
    clearTimeout(timer);
  };
};

export const isHomeScreenApp = (): boolean => window.matchMedia('(display-mode: standalone)').matches;
