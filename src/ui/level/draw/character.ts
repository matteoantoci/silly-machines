import { frameAt } from '../../../model/ending';
import { CHARACTERS, type CharacterLook } from '../../look/characters';
import { lookOf } from '../../look/look';
import { OPENINGS, openingId } from '../../look/openings';
import { clamp, fillDisc, shade, stand, within, type Brush } from './brush';
import { stillPoseAt } from './idle';
import { drawTickle } from './opening';
import { drawLids, drawPupils } from './pupils';
import { drawSoap } from './soap';
import type { Point } from '../../../model/level';
import type { Clip } from '../../art';
import type { ClipLook } from '../../look/clips';
import type { Scene } from './scene';

const BUBBLE_SECONDS = 4;
const GLOW = { up: 58, radius: 105, fade: 0.2 } as const;
const SHRINK = 0.012;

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
  const look = CHARACTERS[state.level.character];
  return { ...look, picture: ending.stillAfter ?? look.picture };
};

const drawStillPose = (brush: Brush, scene: Scene, foot: Point): void => {
  const { state, focus, now, ending } = scene;
  const look = lookNow(scene);
  const { tickle } = lookOf(OPENINGS, openingId(state.level));
  const { angle, stretch, right, up, breath, lids, scene: action } = stillPoseAt(state, now);
  const isBuilding = state.phase.kind === 'build';
  const isIdle = isBuilding || state.phase.kind === 'opening';
  const isStaring = ending.seconds === null ? isBuilding && Math.sin(now * 0.7) <= 0.6 : ending.seconds > 0;
  const scale = [1 - breath / 2, stretch * (1 + breath)] as const;
  within(brush, { x: foot.x + right, y: foot.y - up, angle, scale }, () => {
    stand(brush, look);
    drawPupils(brush, look, isStaring ? null : { x: focus.x - foot.x, y: focus.y - foot.y });
    drawLids(brush, look, lids);
    if (isIdle) {
      drawNoseBubble(brush, look, now);
    }
    if (action !== null && tickle) {
      drawTickle(brush, tickle, { look, t: action });
    }
  });
};

export const drawCharacter = (brush: Brush, scene: Scene, { foot, clip }: { foot: Point; clip: Clip }): void => {
  const { ending, state } = scene;
  const { look, frames } = clip;
  const seconds = ending.seconds ?? 0;
  const lift = liftAt(look, seconds);
  const { shadow } = CHARACTERS[state.level.character];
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
