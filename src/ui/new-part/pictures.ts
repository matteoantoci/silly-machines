import { onSettled } from 'solid-js';
import { inBackground } from '../../background';
import { isElectrical, type Part } from '../../model/parts';
import { loadSprites } from '../art';
import { gripPicture, LIT_PICTURES, toyPicture } from '../look/held';
import { PART_DRAWINGS } from '../parts';
import type { Sprites } from '../art/sprites';

interface Pictures {
  readonly sprites: () => Sprites | null;
  readonly isLoading: () => boolean;
}

const picturesOf = (part: Part): readonly string[] => [
  PART_DRAWINGS[part].look.picture,
  gripPicture(part),
  toyPicture(part),
  ...(isElectrical(part) ? ['shelf'] : []),
];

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
      keep(await loadSprites(picturesOf(part), LIT_PICTURES));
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
