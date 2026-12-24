export interface Maker {
  readonly opening: (level: string, every: number) => Promise<string>;
  readonly placements: (level: string) => readonly string[];
  readonly sheet: (level: string, placement: string, every: number) => Promise<string>;
  readonly moment: (level: string, placement: string, at: number) => Promise<string>;
}

declare global {
  interface Window {
    maker?: Maker;
  }
}
