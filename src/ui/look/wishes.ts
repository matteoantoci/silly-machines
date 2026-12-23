interface Size {
  readonly width: number;
  readonly height: number;
}

export interface WishLook extends Size {
  readonly picture: string;
  readonly inBubble: Size;
}

export const WISHES: Readonly<Record<string, WishLook>> = {
  tissues: { picture: 'tissues', width: 50, height: 33, inBubble: { width: 52, height: 34 } },
};
