import held from '../art/clips/professor-held.json';
import type { Part } from '../../model/parts';

interface HeldBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface HeldPart {
  readonly grip: HeldBox;
  readonly part: HeldBox;
  readonly peekAngle: number;
}

export interface Grip {
  readonly frame: number;
  readonly x: number;
  readonly y: number;
  readonly angle: number;
}

interface HeldLook {
  readonly peek: { readonly frame: number; readonly x: number; readonly y: number };
  readonly grips: readonly Grip[];
  readonly releasedAtFrame: number;
  readonly parts: Readonly<Record<Part, HeldPart>>;
}

export const HELD: HeldLook = held;

export const gripPicture = (part: Part): string => `grip-${part}`;
export const toyPicture = (part: Part): string => `toy-${part}`;

export const LIT_PICTURES = { boot: 'boot-lit' } as const;
