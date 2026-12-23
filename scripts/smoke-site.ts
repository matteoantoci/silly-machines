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
  '.m4a': 'audio/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
};

export interface Site {
  readonly url: string;
  readonly publish: (version: number) => void;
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
    return body.toString().replaceAll(/\{[^{}]*"index\.html"[^{}]*\}/gu, `{url:"index.html",revision:"${version}"}`);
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
  const answers = new WeakSet<Promise<void>>();
  const answer = async (url: string, response: ServerResponse): Promise<void> => {
    const file = fileOf(url);
    const headers = { 'Content-Type': TYPES[extname(file)] ?? 'text/plain', 'Cache-Control': 'no-cache' };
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
    close: async () => closeServer(server),
  };
};
