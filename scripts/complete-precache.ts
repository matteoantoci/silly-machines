import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite';

const SERVICE_WORKER = 'sw.js';
const OF_THE_SERVICE_WORKER = /^(?:sw|workbox-[\w-]+)\.js$/u;

const listFiles = async (folder: string): Promise<readonly string[]> => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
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
        const files = await listFiles(folder);
        const missing = files.filter((file) => !OF_THE_SERVICE_WORKER.test(file) && !worker.includes(`"${file}"`));
        if (missing.length > 0) {
          throw new Error(`The precache has no entry for:\n${missing.join('\n')}`);
        }
      },
    },
  };
};
