import { oxfmt } from 'oxc-config-ai-guardrails';

export default {
  ...oxfmt,
  ignorePatterns: ['.scratch/**', 'docs/**', 'pnpm-lock.yaml'],
};
