import { inspectRun, run, type Run } from '../run';
import { STAGE } from '../stage';
import { findingIf, type Finding } from './fault';
import type { Level, Placement } from '../level';

const FRAMES_PER_SECOND = 60;
const DEEPEST_OVERLAP = 4;
const LONGEST_JUMP = 16;
const SLOWEST_WIN = 12;
const SLOWEST_STOP = 10;

type Positions = ReturnType<Run['positionsAt']>;

const framesOf = ({ seconds, positionsAt }: Run): readonly Positions[] =>
  Array.from({ length: Math.floor(seconds * FRAMES_PER_SECOND) + 1 }, (_, i) => positionsAt(i / FRAMES_PER_SECOND));

const longestJump = (frames: readonly Positions[]): number => {
  let longest = 0;
  for (const [i, frame] of frames.slice(1).entries()) {
    const before = frames[i] ?? {};
    const jumps = Object.entries(frame).map(([id, { x, y }]) =>
      Math.hypot(x - (before[id]?.x ?? x), y - (before[id]?.y ?? y))
    );
    longest = Math.max(longest, ...jumps);
  }
  return longest;
};

const moversOutside = (frames: readonly Positions[]): readonly string[] => {
  const outside = frames.flatMap((frame) =>
    Object.entries(frame).filter(([, { x, y }]) => x < 0 || x > STAGE.width || y < 0 || y > STAGE.height)
  );
  return [...new Set(outside.map(([id]) => id))];
};

const resultOf = ({ seconds, stoppedAt, wonAt, endingAt, cues }: Run): string =>
  JSON.stringify({ seconds, stoppedAt, wonAt, endingAt, cues });

const checkTimes = ({ seconds, wonAt }: Run, name: string): readonly Finding[] => [
  ...findingIf((wonAt ?? 0) > SLOWEST_WIN, 'slow win', `${name}: ${wonAt?.toFixed(1)} s`),
  ...findingIf(wonAt === null && seconds > SLOWEST_STOP, 'slow stop', `${name}: ${seconds.toFixed(1)} s`),
];

export interface Play {
  readonly placement: Placement;
  readonly run: Run;
  readonly findings: readonly Finding[];
}

export const nameOf = (placement: Placement): string => placement.map((part) => part ?? '-').join(' ');

export const play = (level: Level, placement: Placement): Play => {
  const name = nameOf(placement);
  const first = run(level, placement);
  const { run: second, overlap } = inspectRun(level, placement);
  const frames = framesOf(first);
  const isSame = resultOf(first) === resultOf(second) && JSON.stringify(frames) === JSON.stringify(framesOf(second));
  const jump = longestJump(frames);
  const outside = moversOutside(frames);
  return {
    placement,
    run: first,
    findings: [
      ...checkTimes(first, name),
      ...findingIf(!isSame, 'runs differ', name),
      ...findingIf(
        overlap.depth > DEEPEST_OVERLAP,
        'overlap',
        `${name}: ${overlap.mover} ${overlap.depth.toFixed(1)} pt`
      ),
      ...findingIf(jump > LONGEST_JUMP, 'jump', `${name}: ${jump.toFixed(1)} pt`),
      ...findingIf(outside.length > 0, 'off screen', `${name}: ${outside.join(', ')}`),
    ],
  };
};
