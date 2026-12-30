import { within, type Brush } from '../level/draw/brush';
import type { Cue } from '../../model/cue';
import type { Moment } from '../../model/level-state';

interface PartLook {
  readonly picture: string;
  readonly width: number;
  readonly height: number;
}

interface Stand {
  readonly x: number;
  readonly size: number;
}

export interface AtWork extends Moment {
  readonly id: string;
}

interface Job {
  readonly draw: (brush: Brush, now: number) => void;
  readonly show: {
    readonly from: number;
    readonly until: number;
    readonly speed: number;
    readonly touchedAt: number;
    readonly cues: readonly Cue[];
  };
}

export interface PartDrawing {
  readonly look: PartLook;
  readonly stand: Stand;
  readonly draw: (brush: Brush, work: AtWork | null) => void;
  readonly job: Job;
}

export const JOB_BALL = 8;

export const secondsAtWork = ({ id, run, t }: AtWork): number =>
  Math.max(0, t - (run.workingSince.get(id) ?? Infinity));

export const onStand = (
  brush: Brush,
  { x, size, squash = 0 }: Stand & { readonly squash?: number },
  draw: () => void
): void => within(brush, { x, scale: [size, size * (1 - squash)] }, draw);
