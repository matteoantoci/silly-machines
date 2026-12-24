import { createClips, type Picture } from './clips';
import { frameAt } from './frames';
import type { ProfessorClip } from '../look/professor';
import type { Pause } from '../playhead';

interface Take {
  readonly clip: ProfessorClip;
  readonly at: number;
  readonly until: number;
}

interface Takes {
  readonly pauses: readonly Pause[];
  readonly play: (t: number) => Picture | null;
}

export const createTakes = (takes: readonly Take[]): Takes => {
  const clips = createClips(takes.map(({ clip }) => clip));
  const isLate = ({ clip, at }: Take, t: number): boolean => t > at && !clips.isReady(clip);
  return {
    pauses: takes.map(({ clip, at }) => ({ at, isOver: () => !clips.isLoading(clip) })),
    play: (t) => {
      takes.filter((take) => t >= take.until || isLate(take, t)).forEach(({ clip }) => clips.drop(clip));
      const take = takes.find(({ at, until }) => t >= at && t < until);
      return take ? clips.pictureOf(take.clip, frameAt(take.clip, t - take.at)) : null;
    },
  };
};
