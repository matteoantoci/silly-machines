import { placeOf, type Level, type Piece } from '../../model/level';
import { CHARACTERS } from './characters';
import { CLIPS } from './clips';
import { lookOf } from './look';
import { PART_LOOKS } from './parts';
import { PLACES } from './places';
import { WISHES } from './wishes';

export const CART = { picture: 'cart', width: 62, height: 74 } as const;
export const SHELF = { picture: 'shelf' } as const;

const pictureOf = (piece: Piece): readonly string[] => {
  if (piece.kind === 'wish') {
    return [WISHES[piece.id].picture];
  }
  if (piece.kind === 'part') {
    return [PART_LOOKS[piece.part].picture];
  }
  return piece.kind === 'cart' ? [CART.picture] : [];
};

export const backgroundOf = (level: Level): string => lookOf(PLACES, placeOf(level)).background;

const pictureAfter = ({ ending }: Level): readonly string[] => {
  const { after } = lookOf(CLIPS, ending.clip);
  return after === null ? [] : [after];
};

export const picturesOf = (level: Level): readonly string[] => [
  ...new Set([
    ...pictureAfter(level),
    backgroundOf(level),
    SHELF.picture,
    lookOf(CHARACTERS, level.character).picture,
    WISHES[level.wish].picture,
    ...level.menu.map((part) => PART_LOOKS[part].picture),
    ...level.pieces.flatMap(pictureOf),
  ]),
];
