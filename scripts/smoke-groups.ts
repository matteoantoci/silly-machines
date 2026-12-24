import { availableParallelism } from 'node:os';
import { inGroup, report } from './smoke-page.ts';

export type Group = (url: string) => Promise<void>;

const AT_ONCE = Number(process.env['SMOKE_AT_ONCE'] ?? availableParallelism());
const [PART = 1, PARTS = 1] = (process.env['SMOKE_PART'] ?? '1/1').split('/').map(Number);

const inSeconds = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

const choose = (groups: Readonly<Record<string, Group>>, names: readonly string[]): (readonly [string, Group])[] => {
  const unknown = names.filter((name) => !Object.hasOwn(groups, name));
  if (unknown.length > 0) {
    throw new Error(`No group ${unknown.join(', ')}. The groups: ${Object.keys(groups).join(', ')}`);
  }
  return Object.entries(groups).filter(([name]) => names.length === 0 || names.includes(name));
};

export const runGroups = async (
  groups: Readonly<Record<string, Group>>,
  names: readonly string[],
  url: string
): Promise<void> => {
  const waiting = choose(groups, names).filter((_, i) => i % PARTS === PART - 1);
  const started = performance.now();
  const work = async (): Promise<void> => {
    const next = waiting.shift();
    if (next) {
      const [name, play] = next;
      const from = performance.now();
      await inGroup(name, async () => play(url));
      console.log(`DONE  [${name}] ${inSeconds(performance.now() - from)}`);
      await work();
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  console.log(`DONE  all in ${inSeconds(performance.now() - started)}`);
  report();
};
