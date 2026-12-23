export type Sound = 'roll' | 'thud' | 'boing' | 'click' | 'fan' | 'cart' | 'clack' | 'squeak' | 'pop' | 'cheer';

export interface Cue {
  readonly at: number;
  readonly sound: Sound;
  readonly gain?: number;
  readonly rate?: number;
  readonly seconds?: number;
}
