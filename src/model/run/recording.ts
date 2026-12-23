import { UNIT, type Thing } from './machine';
import type { Point } from '../level';

export const FRAMES_PER_SECOND = 60;

const FIELDS = 3;
const TURN = 2 * Math.PI;
const WATCHED_SPEED = 25;

interface MoverPose extends Point {
  readonly angle: number;
}

export type Positions = Readonly<Record<string, MoverPose>>;

export interface Recording {
  readonly add: () => void;
  readonly positionsAt: (t: number) => Positions;
  readonly watchAt: (watch: readonly string[]) => (t: number) => Point;
}

const mix = (from: MoverPose, to: MoverPose, share: number): MoverPose => {
  const turn = to.angle - from.angle;
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    angle: from.angle + (turn - TURN * Math.round(turn / TURN)) * share,
  };
};

export const createRecording = (movers: readonly Thing[], seconds: number): Recording => {
  const width = movers.length * FIELDS;
  const frames = new Float32Array((seconds * FRAMES_PER_SECOND + 1) * width);
  let count = 0;

  const read = (frame: number, mover: number): MoverPose => {
    const at = frame * width + mover * FIELDS;
    return { x: frames[at] ?? 0, y: frames[at + 1] ?? 0, angle: frames[at + 2] ?? 0 };
  };
  const poseAt = (t: number, mover: number): MoverPose => {
    const exact = Math.min(count - 1, Math.max(0, t * FRAMES_PER_SECOND));
    const from = Math.floor(exact);
    return mix(read(from, mover), read(Math.min(count - 1, from + 1), mover), exact - from);
  };
  const speedAt = (frame: number, mover: number): number => {
    const from = read(frame - 1, mover);
    const to = read(frame, mover);
    return Math.hypot(to.x - from.x, to.y - from.y) * FRAMES_PER_SECOND;
  };

  return {
    add: () => {
      let at = count * width;
      for (const { body } of movers) {
        const { x, y } = body.translation();
        frames[at] = x * UNIT;
        frames[at + 1] = y * UNIT;
        frames[at + 2] = body.rotation();
        at += FIELDS;
      }
      count += 1;
    },
    positionsAt: (t) => Object.fromEntries(movers.map(({ plan }, i) => [plan.id, poseAt(t, i)])),
    watchAt: (watch) => {
      const watched = watch.map((id) => movers.findIndex(({ plan }) => plan.id === id)).filter((i) => i !== -1);
      const seen = new Uint8Array(count).fill(watched.at(-1) ?? 0);
      for (let frame = 1; frame < count; frame += 1) {
        const moving = watched.find((mover) => speedAt(frame, mover) > WATCHED_SPEED);
        seen[frame] = moving ?? seen[frame - 1] ?? 0;
      }
      return (t) => {
        const frame = Math.min(count - 1, Math.max(0, Math.round(t * FRAMES_PER_SECOND)));
        return poseAt(t, seen[frame] ?? 0);
      };
    },
  };
};
