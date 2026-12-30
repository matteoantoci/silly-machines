import { placeOf, type Level, type Piece } from '../../model/level';
import { PART_DRAWINGS } from '../parts';
import { CHARACTERS } from './characters';
import { CLIPS } from './clips';
import { lookOf } from './look';
import { PLACE_LOOKS } from './places';
import { WISHES } from './wishes';

export const CART = { picture: 'cart', width: 62, height: 74 } as const;
export const SHELF = { picture: 'shelf' } as const;

const pictureOf = (piece: Piece): readonly string[] => {
  if (piece.kind === 'wish') {
    return [WISHES[piece.id].picture];
  }
  if (piece.kind === 'part') {
    return [PART_DRAWINGS[piece.part].look.picture];
  }
  return piece.kind === 'cart' ? [CART.picture] : [];
};

export const backgroundOf = (level: Level): string => lookOf(PLACE_LOOKS, placeOf(level)).background;

const pictureAfter = ({ ending }: Level): readonly string[] => {
  const { after } = CLIPS[ending.clip];
  return after === null ? [] : [after];
};

export const picturesOf = (level: Level): readonly string[] => [
  ...new Set([
    ...pictureAfter(level),
    backgroundOf(level),
    SHELF.picture,
    CHARACTERS[level.character].picture,
    WISHES[level.wish].picture,
    ...level.menu.map((part) => PART_DRAWINGS[part].look.picture),
    ...level.pieces.flatMap(pictureOf),
  ]),
];
