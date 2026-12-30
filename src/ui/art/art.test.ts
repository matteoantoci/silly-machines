import { describe, expect, test } from 'vitest';
import { placesOf } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import { PARTS, type Part } from '../../model/parts';
import { picturesOf } from '../look';
import { CLIPS } from '../look/clips';
import { CROWN } from '../look/doors';
import { gripPicture, LIT_PICTURES, toyPicture } from '../look/held';
import { lookOf } from '../look/look';
import { PLACE_LOOKS } from '../look/places';
import { PROFESSOR, PROFESSOR_CLIPS } from '../look/professor';
import { BED, BLANKET, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { PART_DRAWINGS } from '../parts';
import { CLIP_FILES, PICTURE_FILES } from './files';

test.each(placesOf(LEVELS))('the art of the %s has a file for its door and its outside', (place) => {
  const { door, outside } = lookOf(PLACE_LOOKS, place);

  expect([door.picture, outside.sky, outside.wall].filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
});

test('the flag of the castle and the crown of a finished door have a file', () => {
  expect(Object.keys(PICTURE_FILES)).toEqual(expect.arrayContaining([PLACE_LOOKS.castle.flag?.picture, CROWN.picture]));
});

test('the art of the workshop has a file for every layer', () => {
  const { head, body, arm, nightCap } = PROFESSOR;
  const layers = [WINDOW_VIEW, ROOM, ...LAMP_LIGHTS, BED, BLANKET, head, body, arm, nightCap].map(
    ({ picture }) => picture
  );

  expect(layers.filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
});

test.each(Object.entries(PROFESSOR_CLIPS))(
  'the clip %s of the professor has a file and a cell for each frame',
  (clip, { cells, frames }) => {
    expect(CLIP_FILES[`professor-${clip}`]).toBeDefined();
    expect(frames.filter(({ cell }) => cells[cell] === undefined)).toEqual([]);
  }
);

test.each(['hello', 'idle', 'pocket'] as const)('the clip %s starts and ends with the same picture', (clip) => {
  const { frames } = PROFESSOR_CLIPS[clip];

  expect(frames.at(-1)?.cell).toBe(frames[0]?.cell);
});

test.each(Object.keys(PARTS) as Part[])('the %s has a file in his hand, in the air and on the floor', (part) => {
  const names = [gripPicture(part), toyPicture(part), PART_DRAWINGS[part].look.picture, ...Object.values(LIT_PICTURES)];

  expect(names.filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
});

describe.each(LEVELS)('the art of $id', (level) => {
  test('has a file for every picture', () => {
    expect(picturesOf(level).filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
  });

  test('has a clip with one frame for each time of the ending', () => {
    const { clip, frames } = level.ending;

    expect(CLIP_FILES[clip]).toBeDefined();
    expect(CLIPS[clip].count).toBe(frames.length);
  });
});
