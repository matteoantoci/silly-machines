import { describe, expect, test } from 'vitest';
import { sampleGap, sampleLevel } from './check/sample-level';
import { FRESH_PROGRESS, type Progress } from './progress';
import { readSaveCode, saveCode } from './save-code';
import type { Level } from './level';

const CASTLE_2: Level = { ...sampleLevel, id: 'castle-2', gaps: [sampleGap({}), sampleGap({ x: 600 })] };
const LEVELS: readonly Level[] = [sampleLevel, CASTLE_2];
const FARM_1: Level = { ...sampleLevel, id: 'farm-1' };

const PLAYED: Progress = {
  finished: ['castle-1'],
  placements: { 'castle-1': ['cheese'], 'castle-2': [null, 'cushion'] },
  seenParts: ['cheese', 'fan'],
};

const CODE_OF_THE_FIRST_VERSION =
  'silly-machines-eJxFjDEKhTAQRO8y9VpomVPYi0WIIwnEVVz9jfy7y4JoO--9ufDjbmVVhFYwFy2WOSEMSNGOyqbFKNhqTFyohyFcH3Erk0Z3nrVDGPSsVZBOy348_gVGah93799GMEenN1E1K9U';
const CODE_WITH_MOON_7_AND_ROCKET =
  'silly-machines-eJxFjTEKwzAUQ--i-WdIl4JP0b14MK6CTZPv4u92Cbl7MYR4lZ6edvxYLReFmwVL1myJL7gnYrC2cpoh2ErR6Q4v-KwhcqM2g9sH0vFEGjtzpree1hLfbBDEr6X-4i_baP0hMFIfoXbv5ZIxX4LCH39FaDi2';
const CODE_WITH_RECORD_VERSION_99 =
  'silly-machines-eJyrVipLLSrOzM9TsrK01FFKy8zLLM5ITVGyio7VUSrISUxOzU3NKylWsqqu1VEqTk3NC0gsAnGjY2sBX5kUgA';
const CODE_WITHOUT_THE_MARK =
  'q1YqSy0qzszPU7Iy1FFKy8zLLM5ITVGyilZKTiwuyUnVNVSK1VEqyElMTs1NzSspVrKqrtVRKk5NzQtILAJxo2NrAQ';

const changeAt = (code: string, i: number): string =>
  `${code.slice(0, i)}${code.charAt(i) === 'x' ? 'y' : 'x'}${code.slice(i + 1)}`;

describe('a save code', () => {
  test('gives back the same progress', async () => {
    expect(await readSaveCode(await saveCode(PLAYED), LEVELS)).toEqual(PLAYED);
    expect(await readSaveCode(await saveCode(FRESH_PROGRESS), LEVELS)).toEqual(FRESH_PROGRESS);
  });

  test('is one word that starts with the name of the game', async () => {
    expect(await saveCode(PLAYED)).toMatch(/^silly-machines-[\w-]+$/u);
  });

  test('is read with the spaces and line breaks of a message', async () => {
    const code = await saveCode(PLAYED);
    const pasted = ` ${code.slice(0, 10)}\n${code.slice(10, 40)} \r\n${code.slice(40)}\n`;

    expect(await readSaveCode(pasted, LEVELS)).toEqual(PLAYED);
  });

  test('of the first version works in a version with more levels', async () => {
    expect(await readSaveCode(CODE_OF_THE_FIRST_VERSION, [...LEVELS, FARM_1])).toEqual(PLAYED);
  });

  test('loses a level or a part that this version does not know, and keeps the rest', async () => {
    expect(await readSaveCode(CODE_WITH_MOON_7_AND_ROCKET, LEVELS)).toEqual(PLAYED);
  });
});

describe('text that is no save code of this game', () => {
  test.each([
    ['nothing', ''],
    ['a word', 'hello'],
    ['a sentence', 'This is not a save code!'],
    ['only the mark', 'silly-machines-'],
    ['the mark and a word', 'silly-machines-hello'],
    ['the code of another game', CODE_WITHOUT_THE_MARK],
    ['a code with an unknown version of the record', CODE_WITH_RECORD_VERSION_99],
    ['a half code', CODE_OF_THE_FIRST_VERSION.slice(0, 80)],
    ['a code with more text', `${CODE_OF_THE_FIRST_VERSION}abcd`],
  ])('is refused when it is %s', async (_, text) => {
    expect(await readSaveCode(text, LEVELS)).toBeNull();
  });

  test('is refused when one character of a code changed', async () => {
    const changed = Array.from(CODE_OF_THE_FIRST_VERSION, (_, i) => changeAt(CODE_OF_THE_FIRST_VERSION, i));
    const read = await Promise.all(changed.map(async (code) => readSaveCode(code, LEVELS)));

    expect(read.filter((progress) => progress !== null)).toEqual([]);
  });
});
