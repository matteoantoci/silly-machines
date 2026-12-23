import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';

const LONGEST_START = 30_000;

type Site = 'pictures' | 'smoke';

const SERVE: Readonly<Record<Site, string>> = {
  pictures: 'vite --config scripts/pictures/vite.config.ts',
  smoke: 'vite preview --mode smoke',
};

const waitForPort = async (child: ChildProcess): Promise<string> => {
  if (!child.stdout) {
    throw new Error('The server has no output to read.');
  }
  const ready = Promise.withResolvers<string>();
  let port = '';
  createInterface({ input: child.stdout }).on('line', (line) => {
    port = /server-port=(\d+)/u.exec(line)?.[1] ?? port;
    if (port !== '' && line.includes('Local')) {
      ready.resolve(port);
    }
  });
  child.on('exit', () => ready.reject(new Error('The server did not start.')));
  const timer = setTimeout(() => child.kill(), LONGEST_START);
  try {
    return await ready.promise;
  } finally {
    clearTimeout(timer);
  }
};

const stop = async (child: ChildProcess): Promise<void> => {
  if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) {
    return;
  }
  process.kill(-child.pid, 'SIGTERM');
  await once(child, 'exit');
};

export const withServer = async (site: Site, use: (url: string) => Promise<void>): Promise<void> => {
  const name = `silly-machines-${site}-${process.pid}`;
  const command = `echo "server-port=$PORT"; exec node_modules/.bin/${SERVE[site]} --host 127.0.0.1 --port "$PORT" --strictPort`;
  const [tool, ...start] = process.env['PORT'] === undefined ? ['portless', name, 'sh'] : ['sh'];
  const child = spawn(tool, [...start, '-c', command], {
    stdio: ['ignore', 'pipe', 'inherit'],
    detached: true,
  });
  try {
    const port = await waitForPort(child);
    await use(`http://127.0.0.1:${port}/silly-machines/`);
  } finally {
    await stop(child);
  }
};
