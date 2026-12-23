import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';

const ENDS = ['.ts', '/index.ts'] as const;

const isFromTheGame = (specifier: string, parent = ''): boolean =>
  specifier.startsWith('.') && extname(specifier) === '' && !parent.includes('/node_modules/');

registerHooks({
  resolve: (specifier, context, nextResolve) => {
    if (!isFromTheGame(specifier, context.parentURL)) {
      return nextResolve(specifier, context);
    }
    const { href } = new URL(specifier, context.parentURL);
    const end = ENDS.find((each) => existsSync(new URL(`${href}${each}`))) ?? '';
    return nextResolve(`${href}${end}`, context);
  },
});
