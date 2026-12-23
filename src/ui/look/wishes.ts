import type { Wish } from '../../model/wishes';

interface Size {
  readonly width: number;
  readonly height: number;
}

export interface WishLook extends Size {
  readonly picture: string;
  readonly inBubble: Size;
}

export const WISHES: Readonly<Record<Wish, WishLook>> = {
  tissues: { picture: 'tissues', width: 50, height: 33, inBubble: { width: 52, height: 34 } },
  trousers: { picture: 'trousers', width: 50.8, height: 50, inBubble: { width: 47, height: 46 } },
  lamp: { picture: 'lamp', width: 39, height: 58, inBubble: { width: 35, height: 52 } },
  'oil-can': { picture: 'oil-can', width: 49.6, height: 52, inBubble: { width: 47, height: 49 } },
};
