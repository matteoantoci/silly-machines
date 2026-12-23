import { frameAt } from '../../../model/ending';
import { CHARACTERS, type CharacterLook } from '../../look/characters';
import { lookOf } from '../../look/look';
import { OPENINGS, openingId } from '../../look/openings';
import { clamp, fillDisc, shade, stand, within, type Brush } from './brush';
import { drawTickle, openingTime, poseAt } from './opening';
import { drawSoap } from './soap';
import type { Point } from '../../../model/level';
import type { Clip } from '../../art';
import type { ClipLook } from '../../look/clips';
import type { Scene } from './scene';

const PUPIL = '#1d1a1a';
const BUBBLE_SECONDS = 4;
const GLOW = { up: 58, radius: 105, fade: 0.2 } as const;
const SHRINK = 0.012;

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

const liftAt = ({ lift }: ClipLook, seconds: number): number => {
  if (!lift) {
    return 0;
  }
  const { from, until, height } = lift;
  return height * Math.sin(Math.PI * clamp((seconds - from) / (until - from)));
};

const isAway = ({ away }: ClipLook, seconds: number): boolean =>
  away !== null && seconds >= away.from && seconds < away.until;

const glowAt = ({ glow }: ClipLook, seconds: number): number =>
  glow ? clamp((seconds - glow.from) / GLOW.fade) * clamp((glow.until - seconds) / GLOW.fade) : 0;

const drawGlow = (brush: Brush, foot: Point, strength: number): void => {
  if (strength <= 0) {
    return;
  }
  const spot = { x: foot.x, y: foot.y - GLOW.up, radius: GLOW.radius };
  const light = brush.c.createRadialGradient(spot.x, spot.y, 10, spot.x, spot.y, spot.radius);
  light.addColorStop(0, 'rgba(255,205,90,.85)');
  light.addColorStop(0.5, 'rgba(255,214,110,.4)');
  light.addColorStop(1, 'rgba(255,214,110,0)');
  within(brush, { alpha: strength }, () => fillDisc(brush, spot, light));
};

const drawNoseBubble = (brush: Brush, { noseBubble, width, height }: CharacterLook, now: number): void => {
  if (!noseBubble) {
    return;
  }
  const cycle = (now % BUBBLE_SECONDS) / BUBBLE_SECONDS;
  const radius = cycle < 0.72 ? noseBubble.radius * clamp(cycle / 0.6) : 0;
  drawSoap(brush, { x: (noseBubble.x - 0.5) * width - radius, y: (noseBubble.y - 1) * height, radius });
};

const lookNow = ({ state, ending }: Scene): CharacterLook => {
  const look = lookOf(CHARACTERS, state.level.character);
  return { ...look, picture: ending.stillAfter ?? look.picture };
};

const drawStillPose = (brush: Brush, scene: Scene, foot: Point): void => {
  const { state, focus, now, ending } = scene;
  const look = lookNow(scene);
  const { poses, tickle } = lookOf(OPENINGS, openingId(state.level));
  const t = openingTime(state, now);
  const { angle, stretch, right, up } = poseAt(t === null ? [] : poses, t ?? 0);
  const isIdle = state.phase.kind === 'build' || t !== null;
  const isStaring = ending.seconds === null ? isIdle && t === null && Math.sin(now * 0.7) <= 0.6 : ending.seconds > 0;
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
  const { look, frames } = clip;
  const seconds = ending.seconds ?? 0;
  const lift = liftAt(look, seconds);
  const { shadow } = lookOf(CHARACTERS, state.level.character);
  if (!isAway(look, seconds)) {
    shade(brush, { x: foot.x, y: foot.y - 1, width: shadow * (1 - lift * SHRINK) }, 0.2);
  }
  const frame = seconds > 0 && !ending.isOver ? frames[frameAt(state.level.ending, seconds)] : undefined;
  if (!frame) {
    drawStillPose(brush, scene, foot);
    return;
  }
  drawGlow(brush, foot, glowAt(look, seconds));
  const { left, top, width, height } = look;
  brush.c.drawImage(frame, foot.x + left, foot.y + top - lift, width, height);
};
