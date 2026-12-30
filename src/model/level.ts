import type { Ending } from './ending';
import type { Part, Start } from './parts';
import type { Wish } from './wishes';

export const PLACES = ['castle', 'farm', 'kitchen', 'sea', 'space'] as const;

export type Place = (typeof PLACES)[number];

export type LevelId = `${Place}-${number}`;

export type Character = 'king' | 'ghost' | 'dragon' | 'knight' | 'clean-knight';

export const LEVELS_PER_PLACE = 24;
export const LEVELS_PER_PAGE = 12;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Disc extends Point {
  readonly radius: number;
}

export type ChainEvent =
  | { readonly mover: string; readonly touches: string }
  | { readonly mover: string; readonly below: number }
  | { readonly mover: string; readonly beyond: number };

export interface Gap {
  readonly x: number;
  readonly base: number;
  readonly starts: Start;
  readonly passed: ChainEvent;
  readonly alive: readonly string[];
}

export type Piece =
  | { readonly kind: 'ramp'; readonly from: Point; readonly to: Point }
  | { readonly kind: 'shelf'; readonly left: number; readonly right: number; readonly y: number }
  | {
      readonly kind: 'wall';
      readonly left: number;
      readonly right: number;
      readonly top: number;
      readonly base: number;
    }
  | { readonly kind: 'button'; readonly id: string; readonly x: number; readonly base: number }
  | ({ readonly kind: 'ball'; readonly id: string; readonly isHeld: boolean; readonly isSteel?: boolean } & Disc)
  | {
      readonly kind: 'dominoes';
      readonly id: string;
      readonly first: number;
      readonly step: number;
      readonly count: number;
      readonly base: number;
    }
  | { readonly kind: 'cart'; readonly id: string; readonly x: number; readonly base: number }
  | {
      readonly kind: 'tower';
      readonly id: string;
      readonly x: number;
      readonly base: number;
      readonly top: number;
      readonly left: number;
      readonly right: number;
      readonly tilt: number;
    }
  | { readonly kind: 'wish'; readonly id: Wish; readonly x: number; readonly base: number }
  | { readonly kind: 'tub'; readonly id: string; readonly left: number; readonly right: number; readonly base: number }
  | {
      readonly kind: 'mat';
      readonly id: string;
      readonly x: number;
      readonly base: number;
      readonly width: number;
    }
  | {
      readonly kind: 'part';
      readonly id: string;
      readonly part: Part;
      readonly x: number;
      readonly base: number;
      readonly starts: Start;
    }
  | {
      readonly kind: 'character';
      readonly x: number;
      readonly base: number;
      readonly discs: readonly Disc[];
    }
  | {
      readonly kind: 'target';
      readonly id: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
    };

export interface Link {
  readonly button: string;
  readonly to: string;
  readonly wire: string;
}

export type Placement = readonly (Part | null)[];

export const nameOf = (placement: Placement): string => placement.map((part) => part ?? '-').join(' ');

interface Lesson {
  readonly teaches: Part;
}

export interface Level {
  readonly id: LevelId;
  readonly character: Character;
  readonly wish: Wish;
  readonly ending: Ending;
  readonly menu: readonly Part[];
  readonly gaps: readonly Gap[];
  readonly pieces: readonly Piece[];
  readonly links: readonly Link[];
  readonly watch: readonly string[];
  readonly goal: { readonly mover: string; readonly target: string };
  readonly solutions: readonly Placement[];
  readonly way: readonly (string | Point)[];
  readonly lesson?: Lesson;
}

export const placeOf = ({ id }: Level): Place => {
  const place = PLACES.find((each) => id.startsWith(`${each}-`));
  if (!place) {
    throw new Error(`The level "${id}" is in no place.`);
  }
  return place;
};

export const footOf = ({ id, pieces }: Level): Point => {
  const character = pieces.find((piece) => piece.kind === 'character');
  if (!character) {
    throw new Error(`The level "${id}" has no character.`);
  }
  return { x: character.x, y: character.base };
};

export const gapId = (index: number): string => `gap-${index}`;

export const onRamp = (ramp: { from: Point; to: Point }, along: number, radius: number): Point => {
  const width = ramp.to.x - ramp.from.x;
  const drop = ramp.to.y - ramp.from.y;
  const length = Math.sqrt(width * width + drop * drop);
  return {
    x: ramp.from.x + (along * width + radius * drop) / length,
    y: ramp.from.y + (along * drop - radius * width) / length,
  };
};
