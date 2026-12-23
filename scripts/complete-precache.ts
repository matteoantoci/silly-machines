import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { STORED_FILES } from '../src/stored-files.ts';
import type { Plugin } from 'vite';

const SERVICE_WORKER = 'sw.js';
const OF_THE_SERVICE_WORKER = /^(?:sw|workbox-[\w-]+)\.js$/u;
const LIST_START = 'precacheAndRoute([';
const ENTRY = /\{url:"(?<url>[^"]+)",revision:(?:null|"(?<revision>[^"]+)")\}/gu;

interface Entry {
  readonly url: string;
  readonly revision: string | undefined;
}

const listFiles = async (folder: string): Promise<readonly string[]> => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((file) => !OF_THE_SERVICE_WORKER.test(file));
};

const readEntries = (worker: string): readonly Entry[] =>
  Array.from(worker.matchAll(ENTRY), ({ groups }) => ({
    url: groups?.['url'] ?? '',
    revision: groups?.['revision'],
  }));

const inTheCache = ({ url, revision }: Entry): string =>
  revision === undefined ? url : `${url}?__WB_REVISION__=${revision}`;

const checkEntries = (entries: readonly Entry[], files: readonly string[]): void => {
  const stored = new Set(entries.map(({ url }) => url));
  const missing = files.filter((file) => !stored.has(file));
  if (missing.length > 0) {
    throw new Error(`The precache has no entry for:\n${missing.join('\n')}`);
  }
};

const storeList = async (folder: string, worker: string, entries: readonly Entry[]): Promise<void> => {
  const names = entries.map(inTheCache);
  const revision = createHash('md5').update(names.join('\n')).digest('hex');
  const list = [...names, inTheCache({ url: STORED_FILES, revision })];
  await writeFile(join(folder, STORED_FILES), JSON.stringify(list));
  await writeFile(
    join(folder, SERVICE_WORKER),
    worker.replace(LIST_START, `${LIST_START}{url:"${STORED_FILES}",revision:"${revision}"},`)
  );
};

export const completePrecache = (): Plugin => {
  let folder = '';
  return {
    name: 'complete-precache',
    apply: 'build',
    enforce: 'post',
    configResolved: ({ root, build }) => {
      folder = join(root, build.outDir);
    },
    closeBundle: {
      order: 'post',
      handler: async () => {
        const worker = await readFile(join(folder, SERVICE_WORKER), 'utf8');
        const entries = readEntries(worker);
        checkEntries(entries, await listFiles(folder));
        await storeList(folder, worker, entries);
      },
    },
  };
};
