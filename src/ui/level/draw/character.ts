import { frameAt } from '../../../model/ending';
import { CHARACTERS, type CharacterLook } from '../../look/characters';
import { lookOf } from '../../look/look';
import { clamp, fillDisc, stand, within, type Brush } from './brush';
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
  const isIdle = state.phase.kind === 'build';
  const isStaring = ending === null ? isIdle && Math.sin(now * 0.7) <= 0.6 : ending > 0;
  within(brush, { ...foot, scale: [1, 1 + 0.008 * Math.sin(now * 2)] }, () => {
    stand(brush, look);
    drawPupils(brush, look, isStaring ? null : { x: focus.x - foot.x, y: focus.y - foot.y });
    if (isIdle) {
      drawNoseBubble(brush, look, now);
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
