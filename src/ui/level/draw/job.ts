import { PARTS, type Part } from '../../../model/parts';
import { drawBall } from './ball';
import { clamp, within, type Brush } from './brush';
import { PINK } from './colours';
import { drawPart, REST, swingAt, type Work } from './part';
import type { Cue } from '../../../model/cue';

const BALL = 8;
const BOUNCE_SECONDS = 0.8;
const SLIDE_SECONDS = 1.6;
const KICK_SECONDS = 1.6;
const FALL_SECONDS = 0.45;
const SLIDE_AT = 0.25;
const PRESSED_SHARE = 0.18;
export const STANDS: Readonly<Record<Part, { readonly x: number; readonly size: number }>> = {
  cushion: { x: 0, size: 0.86 },
  cheese: { x: 0, size: 0.86 },
  fan: { x: -14, size: 0.88 },
  boot: { x: -10, size: 0.8 },
};

export const drawStanding = (
  brush: Brush,
  part: Part,
  { squash = 0, work = REST }: { squash?: number; work?: Work } = {}
): void => {
  const { x, size } = STANDS[part];
  within(brush, { x, scale: [size, size * (1 - squash)] }, () => drawPart(brush, part, work));
};

const APEX = BOUNCE_SECONDS * (PRESSED_SHARE + (1 - PRESSED_SHARE) / 2);

const drawBounce = (brush: Brush, now: number): void => {
  const u = (now % BOUNCE_SECONDS) / BOUNCE_SECONDS;
  const air = Math.max(0, (u - PRESSED_SHARE) / (1 - PRESSED_SHARE));
  const squash = u < PRESSED_SHARE ? Math.sin((u / PRESSED_SHARE) * Math.PI) * 0.22 : 0;
  const hop = 4 * air * (1 - air);
  drawStanding(brush, 'cushion', { squash });
  drawBall(brush, { x: 0, y: -31 - hop * 26 + squash * 26, radius: BALL, angle: 0 }, PINK);
};

const drawSlide = (brush: Brush, now: number): void => {
  const t = now % SLIDE_SECONDS;
  const u = clamp((t - SLIDE_AT) / 0.8) ** 1.6;
  drawStanding(brush, 'cheese');
  within(brush, { alpha: clamp((1.35 - t) * 6) }, () => {
    drawBall(brush, { x: 1 + u * 38, y: -57 + u * 47, radius: BALL, angle: u * 6 }, PINK);
  });
};

const drawBlow = (brush: Brush, now: number): void =>
  drawStanding(brush, 'fan', { work: { ...REST, spin: now * 18, wind: 1 } });

const drawKick = (brush: Brush, now: number): void => {
  const t = now % KICK_SECONDS;
  const since = t - FALL_SECONDS;
  const fly = Math.max(0, since);
  const fall = clamp(t / FALL_SECONDS) ** 2;
  drawStanding(brush, 'boot', { work: { ...REST, swing: swingAt(since) } });
  within(brush, { alpha: clamp((0.75 - since) * 5) }, () => {
    const spot = { x: 2 + fly * 95, y: -78 + fall * 42 - fly * 60 + fly * fly * 90 };
    drawBall(brush, { ...spot, radius: BALL, angle: fly * 9 }, PINK);
  });
};

const touchCues = (part: Part): readonly Cue[] => PARTS[part].reactions.touch?.cues ?? [];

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

export const JOBS: Readonly<Record<Part, Job>> = {
  cushion: {
    draw: drawBounce,
    show: {
      from: APEX,
      until: APEX + BOUNCE_SECONDS,
      speed: 0.5,
      touchedAt: BOUNCE_SECONDS,
      cues: [{ at: 0, sound: 'boing' }],
    },
  },
  cheese: {
    draw: drawSlide,
    show: { from: 0, until: 1.4, speed: 0.85, touchedAt: SLIDE_AT, cues: [{ at: 0, sound: 'roll', seconds: 0.8 }] },
  },
  fan: { draw: drawBlow, show: { from: 0, until: 1.6, speed: 1, touchedAt: 0, cues: touchCues('fan') } },
  boot: { draw: drawKick, show: { from: 0, until: 1.3, speed: 0.8, touchedAt: FALL_SECONDS, cues: touchCues('boot') } },
};

export const drawJob = (brush: Brush, part: Part, now: number): void => JOBS[part].draw(brush, now);
