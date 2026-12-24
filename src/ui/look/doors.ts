import type { Character } from '../../model/level';

interface Area {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface DoorLook {
  readonly picture: string;
  readonly width: number;
  readonly height: number;
  readonly opening: Area;
  readonly arch: string;
  readonly cleanWood: Area & { readonly mirrorAt: number; readonly outline: string };
  readonly dweller: { readonly character: Character; readonly width: number };
}

export const DOOR_SIZE = { width: 273, height: 456 } as const;

export const CROWN = { picture: 'crown', left: 92, top: -52, width: 86, height: 58.7 } as const;

export const CASTLE_DOOR: DoorLook = {
  picture: 'door-castle',
  ...DOOR_SIZE,
  opening: { left: 47, top: 103, width: 179, height: 344 },
  arch: '50% 50% 0 0 / 28.5% 28.5% 0 0',
  cleanWood: {
    left: 59,
    top: 142,
    width: 145,
    height: 149,
    mirrorAt: 291,
    outline: 'polygon(0 0, 100% 0, 100% 76%, 93% 76%, 93% 100%, 0 100%)',
  },
  dweller: { character: 'dragon', width: 249 },
};
