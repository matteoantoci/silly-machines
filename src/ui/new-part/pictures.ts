import { onSettled } from 'solid-js';
import { inBackground } from '../../background';
import { loadSprites } from '../art';
import { gripPicture, LIT_PICTURES, toyPicture } from '../look/held';
import { PART_LOOKS } from '../look/parts';
import type { Part } from '../../model/parts';
import type { Sprites } from '../art/sprites';

interface Pictures {
  readonly sprites: () => Sprites | null;
  readonly isLoading: () => boolean;
}

export const createPictures = (part: Part, pixelsPerPoint: () => number): Pictures => {
  let sprites: Sprites | null = null;
  let isLoading = true;
  let isGone = false;
  const keep = (ready: Sprites): void => {
    if (!isGone) {
      ready.fit(pixelsPerPoint());
      sprites = ready;
    }
  };
  const load = async (): Promise<void> => {
    try {
      keep(await loadSprites([PART_LOOKS[part].picture, gripPicture(part), toyPicture(part)], LIT_PICTURES));
    } finally {
      isLoading = false;
    }
  };
  onSettled(() => {
    inBackground(load);
    return () => {
      isGone = true;
      sprites?.clear();
    };
  });
  return { sprites: () => sprites, isLoading: () => isLoading };
};
