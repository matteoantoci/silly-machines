import { PROFESSOR_CLIPS, type ProfessorClip } from '../look/professor';

const startsOf = (clip: ProfessorClip): readonly number[] => {
  let end = 0;
  return PROFESSOR_CLIPS[clip].frames.map(({ seconds }) => {
    const start = end;
    end += seconds;
    return start;
  });
};

const STARTS: Readonly<Record<ProfessorClip, readonly number[]>> = {
  hello: startsOf('hello'),
  idle: startsOf('idle'),
  pocket: startsOf('pocket'),
  yawn: startsOf('yawn'),
  'to-bed': startsOf('to-bed'),
  'wake-up': startsOf('wake-up'),
};

export const startOf = (clip: ProfessorClip, frame: number): number => STARTS[clip][frame] ?? 0;

export const frameAt = (clip: ProfessorClip, t: number): number =>
  Math.max(
    0,
    STARTS[clip].findLastIndex((start) => start <= t)
  );

export const secondsOf = (clip: ProfessorClip): number => {
  const last = STARTS[clip].length - 1;
  return startOf(clip, last) + (PROFESSOR_CLIPS[clip].frames[last]?.seconds ?? 0);
};
