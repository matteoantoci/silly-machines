export type Rule =
  | 'solution fails'
  | 'unlisted win'
  | 'no solution'
  | 'no level with two solutions'
  | 'stop is no gap'
  | 'stop leads nowhere'
  | 'slow win'
  | 'slow stop'
  | 'overlap'
  | 'jump'
  | 'off screen'
  | 'difficulty'
  | 'touch distance'
  | 'no-touch zone'
  | 'runs differ'
  | 'sensitive'
  | 'law of the tools';

export interface Finding {
  readonly rule: Rule;
  readonly detail: string;
}

export interface Fault extends Finding {
  readonly level: string;
}

export const findingIf = (isBroken: boolean, rule: Rule, detail: string): readonly Finding[] =>
  isBroken ? [{ rule, detail }] : [];
