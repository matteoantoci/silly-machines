export interface ParentProblem {
  readonly left: number;
  readonly right: number;
}

const FACTORS = [3, 4, 5, 6, 7, 8, 9] as const;
const EASIEST: ParentProblem = { left: 3, right: 3 };

const PROBLEMS: readonly ParentProblem[] = FACTORS.flatMap((left) => FACTORS.map((right) => ({ left, right })));

export const parentProblem = (seed: number, last: ParentProblem | null): ParentProblem => {
  const choices = PROBLEMS.filter(({ left, right }) => left !== last?.left || right !== last.right);
  return choices[seed % choices.length] ?? EASIEST;
};

export const isParentAnswer = ({ left, right }: ParentProblem, answer: number): boolean => answer === left * right;
