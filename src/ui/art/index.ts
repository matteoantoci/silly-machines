import { picturesOf } from '../look';
import { cellsOf, CLIPS, type Cell, type ClipLook } from '../look/clips';
import { lookOf } from '../look/look';
import { cutClip, releaseFrames, type Frames } from './clip';
import { CLIP_FILES, PICTURE_FILES } from './files';
import { createSprites, type Sprites } from './sprites';
import type { ClipName } from '../../model/ending';
import type { Level } from '../../model/level';

export interface Clip {
  readonly look: ClipLook;
  readonly frames: Frames;
}

export interface Art {
  readonly sprites: Sprites;
  readonly clip: Clip;
  readonly release: () => void;
}

const loadImage = async (url: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

export const loadFrames = async (sheet: string, cells: readonly Cell[]): Promise<Frames> =>
  cutClip(await loadImage(lookOf(CLIP_FILES, sheet)), cells);

const loadClip = async (id: ClipName): Promise<Clip> => {
  const look = CLIPS[id];
  return { look, frames: await loadFrames(id, cellsOf(look)) };
};

export const loadSprites = async (
  names: readonly string[],
  shownAs: Readonly<Record<string, string>> = {}
): Promise<Sprites> =>
  createSprites(
    new Map(
      await Promise.all(
        names.map(async (name) => [name, await loadImage(lookOf(PICTURE_FILES, shownAs[name] ?? name))] as const)
      )
    )
  );

export const loadArt = async (level: Level): Promise<Art> => {
  const [clip, sprites] = await Promise.all([loadClip(level.ending.clip), loadSprites(picturesOf(level))]);
  return {
    sprites,
    clip,
    release: () => {
      sprites.clear();
      releaseFrames(clip.frames);
    },
  };
};
