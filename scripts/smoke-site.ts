import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer, type Server, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';

const BUILT = 'dist';
const BASE = '/silly-machines/';
const TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.m4a': 'audio/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
};

export interface Site {
  readonly url: string;
  readonly publish: (version: number) => void;
  readonly holdBack: (file: string) => () => void;
  readonly close: () => Promise<void>;
}

const fileOf = (url: string): string => {
  const { pathname } = new URL(url, 'http://site');
  return pathname === BASE ? 'index.html' : normalize(pathname.replace(BASE, ''));
};

const markVersion = (file: string, body: Buffer, version: number): Buffer | string => {
  if (file === 'index.html') {
    return body.toString().replace('<html', `<html data-version="${version}"`);
  }
  if (file === 'sw.js') {
    return body
      .toString()
      .replaceAll(/\{url:"(index\.html|stored-files\.json)",[^{}]*\}/gu, `{url:"$1",revision:"${version}"}`);
  }
  if (file === 'stored-files.json') {
    return body.toString().replaceAll(/"(index\.html|stored-files\.json)\?[^"]*"/gu, `"$1?__WB_REVISION__=${version}"`);
  }
  return body;
};

const closeServer = async (server: Server): Promise<void> => {
  if (server.listening) {
    const closed = once(server, 'close');
    server.close();
    server.closeAllConnections();
    await closed;
  }
};

export const openSite = async (): Promise<Site> => {
  let version = 1;
  const held = new Map<string, Promise<void>>();
  const answers = new WeakSet<Promise<void>>();
  const answer = async (url: string, response: ServerResponse): Promise<void> => {
    const file = fileOf(url);
    const headers = { 'Content-Type': TYPES[extname(file)] ?? 'text/plain', 'Cache-Control': 'no-cache' };
    await held.get(file);
    try {
      const body = markVersion(file, await readFile(join(BUILT, file)), version);
      response.writeHead(200, headers).end(body);
    } catch {
      response.writeHead(404).end();
    }
  };
  const server = createServer((request, response) => {
    answers.add(answer(request.url ?? BASE, response));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('The site has no port.');
  }
  return {
    url: `http://127.0.0.1:${address.port}${BASE}`,
    publish: (next) => {
      version = next;
    },
    holdBack: (file) => {
      const gate = Promise.withResolvers<void>();
      held.set(file, gate.promise);
      return gate.resolve;
    },
    close: async () => closeServer(server),
  };
};
