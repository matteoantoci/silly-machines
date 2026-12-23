export type Sound =
  | 'roll'
  | 'thud'
  | 'boing'
  | 'click'
  | 'fan'
  | 'cart'
  | 'clack'
  | 'squeak'
  | 'pop'
  | 'kick'
  | 'sneeze'
  | 'cheer'
  | 'tap'
  | 'place'
  | 'whistle';

export interface Cue {
  readonly at: number;
  readonly sound: Sound;
  readonly gain?: number;
  readonly rate?: number;
  readonly seconds?: number;
  readonly delay?: number;
}
