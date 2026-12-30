export type Sound =
  | 'roll'
  | 'thud'
  | 'boing'
  | 'click'
  | 'fan'
  | 'hum'
  | 'cart'
  | 'clack'
  | 'squeak'
  | 'pop'
  | 'kick'
  | 'sneeze'
  | 'cheer'
  | 'tap'
  | 'place'
  | 'whistle'
  | 'yawn'
  | 'snore';

export interface Cue {
  readonly at: number;
  readonly sound: Sound;
  readonly gain?: number;
  readonly rate?: number;
  readonly seconds?: number;
  readonly delay?: number;
}

export type PlayCue = (cue: Cue) => () => void;
