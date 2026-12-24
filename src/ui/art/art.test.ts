import { describe, expect, test } from 'vitest';
import { placesOf } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import { picturesOf } from '../look';
import { CLIPS } from '../look/clips';
import { lookOf } from '../look/look';
import { PLACE_LOOKS } from '../look/places';
import { PROFESSOR, PROFESSOR_CLIPS } from '../look/professor';
import { BED, BLANKET, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { CLIP_FILES, PICTURE_FILES } from './files';

test.each(placesOf(LEVELS))('the art of the %s has a file for its door and its outside', (place) => {
  const { door, outside } = lookOf(PLACE_LOOKS, place);

  expect([door.picture, outside.sky, outside.wall].filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
});

test('the art of the workshop has a file for every layer', () => {
  const { head, body, arm, nightCap } = PROFESSOR;
  const layers = [WINDOW_VIEW, ROOM, ...LAMP_LIGHTS, BED, BLANKET, PROFESSOR, head, body, arm, nightCap].map(
    ({ picture }) => picture
  );

  expect(layers.filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
});

test.each(Object.entries(PROFESSOR_CLIPS))(
  'the clip %s of the professor has a file, a cell for each frame, and starts and ends with the same picture',
  (clip, { cells, frames }) => {
    expect(CLIP_FILES[`professor-${clip}`]).toBeDefined();
    expect(frames.filter(({ cell }) => cells[cell] === undefined)).toEqual([]);
    expect(frames.at(-1)?.cell).toBe(frames[0]?.cell);
  }
);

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
