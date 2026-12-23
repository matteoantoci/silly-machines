import { expect, test } from 'vitest';
import credits from './credits.json';

const SOUNDS = Object.keys(
  import.meta.glob(['/public/**/*.{m4a,mp3,wav,ogg,aac,flac}', '/src/**/*.{m4a,mp3,wav,ogg,aac,flac}'])
);
const PICTURES = Object.keys(
  import.meta.glob(['/public/**/*.{webp,png,jpg,svg,avif}', '/src/**/*.{webp,png,jpg,svg,avif}'], { query: '?url' })
);

const isIn = (file: string, pattern: string): boolean =>
  pattern.endsWith('/*') ? file.startsWith(pattern.slice(0, -1)) : file === pattern;

const without = (files: readonly string[], patterns: readonly string[]): readonly string[] =>
  files.filter((file) => !patterns.some((pattern) => isIn(file, pattern)));

const SOUND_CREDITS = credits.entries.flatMap(({ files }) => files.map((file) => `/public/${file}`));

test('every sound file of the build has a credit', () => {
  expect(SOUNDS).toContain('/public/sounds/roll.m4a');
  expect(without(SOUNDS, SOUND_CREDITS)).toEqual([]);
});

test('every picture and clip of the build has a credit', () => {
  expect(PICTURES).toContain('/src/ui/art/pictures/dragon.webp');
  expect(without(PICTURES, credits.pictures.files)).toEqual([]);
});

test('the credits name no sound that the build does not have', () => {
  expect(without(SOUND_CREDITS, SOUNDS)).toEqual([]);
});

test('every sound has its title, author, page and a licence of the list', () => {
  const facts = credits.entries.flatMap(({ title, author }) => [title, author]);
  const pages = credits.entries.map(({ url }) => new URL(url).protocol);
  const licences = credits.entries.map(({ licence }) => licence);

  expect(facts).not.toContain('');
  expect(new Set(pages)).toEqual(new Set(['https:']));
  expect(Object.keys(credits.licences)).toEqual(expect.arrayContaining(licences));
});
