import { frameAt } from '../../../model/ending';
import { CHARACTERS, type CharacterLook } from '../../look/characters';
import { lookOf } from '../../look/look';
import { OPENINGS, openingId } from '../../look/openings';
import { clamp, fillDisc, stand, within, type Brush } from './brush';
import { drawTickle, openingTime, poseAt } from './opening';
import { drawSoap } from './soap';
import type { Point } from '../../../model/level';
import type { Clip } from '../../art';
import type { Scene } from './scene';

const PUPIL = '#1d1a1a';
const BUBBLE_SECONDS = 4;

const drawPupils = (brush: Brush, look: CharacterLook, focus: Point | null): void => {
  const { eyes, width, height, pupil } = look;
  for (const eye of eyes) {
    const x = (eye.x - 0.5) * width;
    const y = (eye.y - 1) * height;
    const right = (focus?.x ?? x) - x;
    const down = (focus?.y ?? y) - y;
    const far = Math.hypot(right, down) || 1;
    const reach = pupil.reach / far;
    fillDisc(brush, { x: x + right * reach, y: y + down * reach * 0.8, radius: pupil.radius }, PUPIL);
  }
};

const drawNoseBubble = (brush: Brush, { noseBubble, width, height }: CharacterLook, now: number): void => {
  if (!noseBubble) {
    return;
  }
  const cycle = (now % BUBBLE_SECONDS) / BUBBLE_SECONDS;
  const radius = cycle < 0.72 ? noseBubble.radius * clamp(cycle / 0.6) : 0;
  drawSoap(brush, { x: (noseBubble.x - 0.5) * width - radius, y: (noseBubble.y - 1) * height, radius });
};

const drawStillPose = (brush: Brush, scene: Scene, foot: Point): void => {
  const { state, focus, now, ending } = scene;
  const look = lookOf(CHARACTERS, state.level.character);
  const { poses, tickle } = lookOf(OPENINGS, openingId(state.level));
  const t = openingTime(state, now);
  const { angle, stretch, right, up } = poseAt(t === null ? [] : poses, t ?? 0);
  const isIdle = state.phase.kind === 'build' || t !== null;
  const isStaring = ending === null ? isIdle && t === null && Math.sin(now * 0.7) <= 0.6 : ending > 0;
  const scale = [1, stretch * (1 + 0.008 * Math.sin(now * 2))] as const;
  within(brush, { x: foot.x + right, y: foot.y - up, angle, scale }, () => {
    stand(brush, look);
    drawPupils(brush, look, isStaring ? null : { x: focus.x - foot.x, y: focus.y - foot.y });
    if (isIdle) {
      drawNoseBubble(brush, look, now);
    }
    if (t !== null && tickle) {
      drawTickle(brush, tickle, { look, t });
    }
  });
};

export const drawCharacter = (brush: Brush, scene: Scene, { foot, clip }: { foot: Point; clip: Clip }): void => {
  const { ending, state } = scene;
  const index = ending !== null && ending > 0 ? frameAt(state.level.ending, ending) : clip.frames.length - 1;
  const frame = clip.frames[index];
  if (index === clip.frames.length - 1 || !frame) {
    drawStillPose(brush, scene, foot);
    return;
  }
  const { left, top, width, height } = clip.look;
  brush.c.drawImage(frame, foot.x + left, foot.y + top, width, height);
};
