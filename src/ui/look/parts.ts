import type { Part } from '../../model/parts';

export interface PartLook {
  readonly picture: string;
  readonly width: number;
  readonly height: number;
  readonly puffs: boolean;
}

export const PART_LOOKS: Readonly<Record<Part, PartLook>> = {
  cushion: { picture: 'cushion', width: 98, height: 30, puffs: true },
  cheese: { picture: 'cheese', width: 90, height: 66, puffs: false },
  fan: { picture: 'fan', width: 51, height: 78, puffs: false },
  magnet: { picture: 'magnet', width: 66.9, height: 68, puffs: false },
  boot: { picture: 'boot', width: 83, height: 66, puffs: false },
};
