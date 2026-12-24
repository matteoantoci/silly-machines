import { beforeAll, describe, expect, test } from 'vitest';
import { run, startPhysics, type Run } from '../run';
import { castle11 } from './castle-11';
import type { Placement } from '../level';
import type { Part } from '../parts';

const OUTCOMES: Readonly<Record<'win' | 'gap 0' | 'gap 1' | 'gap 2', readonly string[]>> = {
  win: ['cushion cheese fan'],
  'gap 0': [
    '- - -',
    '- - cheese',
    '- - fan',
    '- - cushion',
    '- cheese -',
    '- cheese cheese',
    '- cheese fan',
    '- cheese cushion',
    '- fan -',
    '- fan cheese',
    '- fan fan',
    '- fan cushion',
    '- cushion -',
    '- cushion cheese',
    '- cushion fan',
    '- cushion cushion',
    'cheese - -',
    'cheese - cheese',
    'cheese - fan',
    'cheese - cushion',
    'cheese cheese -',
    'cheese cheese cheese',
    'cheese cheese fan',
    'cheese cheese cushion',
    'cheese fan -',
    'cheese fan cheese',
    'cheese fan fan',
    'cheese fan cushion',
    'cheese cushion -',
    'cheese cushion cheese',
    'cheese cushion fan',
    'cheese cushion cushion',
    'fan - -',
    'fan - cheese',
    'fan - fan',
    'fan - cushion',
    'fan cheese -',
    'fan cheese cheese',
    'fan cheese fan',
    'fan cheese cushion',
    'fan fan -',
    'fan fan cheese',
    'fan fan fan',
    'fan fan cushion',
    'fan cushion -',
    'fan cushion cheese',
    'fan cushion fan',
    'fan cushion cushion',
  ],
  'gap 1': [
    'cushion - -',
    'cushion - cheese',
    'cushion - fan',
    'cushion - cushion',
    'cushion fan -',
    'cushion fan cheese',
    'cushion fan fan',
    'cushion fan cushion',
    'cushion cushion -',
    'cushion cushion cheese',
    'cushion cushion fan',
    'cushion cushion cushion',
  ],
  'gap 2': ['cushion cheese -', 'cushion cheese cheese', 'cushion cheese cushion'],
};

const placementOf = (text: string): Placement => text.split(' ').map((name) => (name === '-' ? null : (name as Part)));

beforeAll(startPhysics);

const outcomeOf = ({ stoppedAt, wonAt }: Run): string => (wonAt === null ? `gap ${stoppedAt}` : 'win');

describe('Castle 11 has the outcome of the castle test', () => {
  test.each(Object.entries(OUTCOMES).flatMap(([outcome, texts]) => texts.map((text) => [text, outcome])))(
    '%s: %s',
    (text, outcome) => {
      expect(outcomeOf(run(castle11, placementOf(text)))).toBe(outcome);
    }
  );
});
