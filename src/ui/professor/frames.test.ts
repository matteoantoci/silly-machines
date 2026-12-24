import { expect, test } from 'vitest';
import { PROFESSOR_CLIPS, type ProfessorClip } from '../look/professor';
import { frameAt, secondsOf, startOf } from './frames';

test.each(Object.keys(PROFESSOR_CLIPS) as ProfessorClip[])(
  'the clip %s shows each frame, then stays at its last',
  (clip) => {
    const { frames } = PROFESSOR_CLIPS[clip];
    const middles = frames.map(({ seconds }, frame) => startOf(clip, frame) + seconds / 2);

    expect(middles.map((t) => frameAt(clip, t))).toEqual(frames.map((_, frame) => frame));
    expect(frameAt(clip, secondsOf(clip) + 1)).toBe(frames.length - 1);
  }
);
