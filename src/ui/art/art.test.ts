import { describe, expect, test } from 'vitest';
import { LEVELS } from '../../model/levels';
import { picturesOf } from '../look';
import { CLIPS } from '../look/clips';
import { CLIP_FILES, PICTURE_FILES } from './files';

describe.each(LEVELS)('the art of $id', (level) => {
  test('has a file for every picture', () => {
    expect(picturesOf(level).filter((name) => PICTURE_FILES[name] === undefined)).toEqual([]);
  });

  test('has a clip with one frame for each time of the ending', () => {
    const { clip, frames } = level.ending;

    expect(CLIP_FILES[clip]).toBeDefined();
    expect(CLIPS[clip]?.count).toBe(frames.length);
  });
});
