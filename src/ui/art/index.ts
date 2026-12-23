import { picturesOf } from '../look';
import { CLIPS, type ClipLook } from '../look/clips';
import { lookOf } from '../look/look';
import { cutClip } from './clip';
import { CLIP_FILES, PICTURE_FILES } from './files';
import { createSprites, type Sprites } from './sprites';
import type { ClipName } from '../../model/ending';
import type { Level } from '../../model/level';

export interface Clip {
  readonly look: ClipLook;
  readonly frames: readonly HTMLCanvasElement[];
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

const loadClip = async (id: ClipName): Promise<Clip> => {
  const look = CLIPS[id];
  return { look, frames: cutClip(await loadImage(lookOf(CLIP_FILES, id)), look) };
};

export const loadSprites = async (names: readonly string[]): Promise<Sprites> =>
  createSprites(
    new Map(await Promise.all(names.map(async (name) => [name, await loadImage(lookOf(PICTURE_FILES, name))] as const)))
  );

export const loadArt = async (level: Level): Promise<Art> => {
  const [clip, sprites] = await Promise.all([loadClip(level.ending.clip), loadSprites(picturesOf(level))]);
  return {
    sprites,
    clip,
    release: () => {
      sprites.clear();
      for (const frame of clip.frames) {
        frame.width = 0;
      }
    },
  };
};
