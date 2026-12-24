import { PROFESSOR_CLIPS } from '../look/professor';
import { startOf } from './frames';

export const WORKSHOP_CLIPS = ['hello', 'idle'] as const;

type WorkshopClip = (typeof WORKSHOP_CLIPS)[number];

export interface Step {
  readonly clip: WorkshopClip;
  readonly frame: number;
  readonly seconds: number;
}

export interface Acting {
  readonly steps: readonly Step[];
  readonly at: number;
  readonly since: number;
  readonly idles: number;
}

export type Loaded = Readonly<Record<WorkshopClip, boolean>>;

const IDLES_BEFORE_A_HELLO = 3;

const SQUATS = [3, 9, 10, 11] as const;
const ARM_OUT = 16;
const FIRST_OF_THE_JAB = 29;
const LONG_POINT = 33;
const JAB_SECONDS = 0.14;

const IDLE_AT_REST = [0, 1, 2, 3, 4, 19, 47, 48, 49, 50, 51, 52] as const;
const RUSH_SECONDS = 0.02;
const LONGEST_RUSH = 5;

const stepsOf = (clip: WorkshopClip): readonly Step[] =>
  PROFESSOR_CLIPS[clip].frames.map(({ seconds }, frame) => ({ clip, frame, seconds }));

const STEPS: Readonly<Record<WorkshopClip, readonly Step[]>> = { hello: stepsOf('hello'), idle: stepsOf('idle') };

const helloFrom = (frame: number, until = STEPS.hello.length): readonly Step[] => STEPS.hello.slice(frame, until);

const SHORT_POINT: Step = { clip: 'hello', frame: LONG_POINT, seconds: JAB_SECONDS };
const POINT: readonly Step[] = [SHORT_POINT, ...helloFrom(FIRST_OF_THE_JAB)];

export const SECONDS_UNTIL_HE_POINTS = startOf('hello', ARM_OUT);

export const WAITING: Acting = { steps: [], at: 0, since: 0, idles: IDLES_BEFORE_A_HELLO };

export const stepOf = ({ steps, at }: Acting): Step | null => steps[at] ?? null;

const nextClip = (idles: number, loaded: Loaded): WorkshopClip | null => {
  if (loaded.hello && idles >= IDLES_BEFORE_A_HELLO) {
    return 'hello';
  }
  return loaded.idle ? 'idle' : null;
};

const startNext = (acting: Acting, since: number, loaded: Loaded): Acting => {
  const clip = nextClip(acting.idles, loaded);
  return clip === null
    ? { ...acting, steps: [], at: 0 }
    : { steps: STEPS[clip], at: 0, since, idles: clip === 'idle' ? acting.idles + 1 : 0 };
};

export const actUntil = (acting: Acting, now: number, loaded: Loaded): Acting => {
  const step = stepOf(acting);
  if (step === null) {
    return startNext(acting, now, loaded);
  }
  const end = acting.since + step.seconds;
  if (now < end) {
    return acting;
  }
  const isLast = acting.at === acting.steps.length - 1;
  const next = isLast ? startNext(acting, end, loaded) : { ...acting, at: acting.at + 1, since: end };
  return next.steps.length === 0 ? next : actUntil(next, now, loaded);
};

const rushToRest = (frame: number): readonly Step[] => {
  const way = IDLE_AT_REST.map((rest) => rest - frame).reduce((one, other) =>
    Math.abs(other) < Math.abs(one) ? other : one
  );
  const count = Math.min(LONGEST_RUSH, Math.abs(way));
  return Array.from({ length: count }, (_, i) => ({
    clip: 'idle',
    frame: frame + Math.round(((i + 1) * way) / count),
    seconds: RUSH_SECONDS,
  }));
};

const raiseTheArmFrom = (frame: number): readonly Step[] => [
  ...helloFrom(LONG_POINT + 1, frame).toReversed(),
  ...POINT,
];

const skipTheNextJump = (frame: number): readonly Step[] | null => {
  const squat = SQUATS.find((each) => each >= frame);
  return squat === undefined ? null : [...helloFrom(frame + 1, squat + 1), ...helloFrom(ARM_OUT)];
};

const isStanding = ({ clip, frame }: Step): boolean =>
  clip === 'idle' || frame === 0 || frame === STEPS.hello.length - 1;

const wayToThePoint = (step: Step): readonly Step[] | null => {
  const { clip, frame } = step;
  if (isStanding(step)) {
    return [...(clip === 'idle' ? rushToRest(frame) : []), ...raiseTheArmFrom(STEPS.hello.length - 1)];
  }
  if (frame < LONG_POINT) {
    return skipTheNextJump(frame);
  }
  return frame === LONG_POINT ? helloFrom(FIRST_OF_THE_JAB) : raiseTheArmFrom(frame);
};

export const pointAt = (acting: Acting, now: number, loaded: Loaded): Acting => {
  const step = stepOf(acting);
  const way = step === null ? raiseTheArmFrom(STEPS.hello.length - 1) : wayToThePoint(step);
  if (!loaded.hello || way === null) {
    return acting;
  }
  const seconds = step === null || isStanding(step) ? 0 : Math.min(step.seconds, JAB_SECONDS);
  return step === null || acting.since + seconds <= now
    ? { steps: way, at: 0, since: now, idles: 0 }
    : { steps: [{ ...step, seconds }, ...way], at: 0, since: acting.since, idles: 0 };
};
