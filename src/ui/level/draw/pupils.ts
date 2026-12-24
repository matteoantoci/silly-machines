import { eyesFromTheFoot, lookFrom, type EyesLook } from '../../look/pupils';
import { CIRCLE, fillDisc, style, within, type Brush } from './brush';
import type { Point } from '../../../model/level';
import type { CharacterLook } from '../../look/characters';

const PUPIL = '#1d1a1a';
const SHUT_LINE = 0.4;
const SAG = 0.5;

export const drawPupils = (brush: Brush, look: EyesLook, focus: Point | null): void => {
  for (const eye of eyesFromTheFoot(look)) {
    const { x, y } = lookFrom(look, eye, focus);
    fillDisc(brush, { x: eye.x + x, y: eye.y + y, radius: look.pupil.radius }, PUPIL);
  }
};

export const drawLids = (brush: Brush, look: CharacterLook, lids: number): void => {
  if (lids <= 0) {
    return;
  }
  const { c } = brush;
  const { width, height, colour, edge } = look.lid;
  for (const eye of eyesFromTheFoot(look)) {
    within(brush, eye, () => {
      c.beginPath();
      c.ellipse(0, 0, width, height, 0, 0, CIRCLE);
      c.clip();
      style(c, { fillStyle: colour, strokeStyle: edge, lineWidth: 1.6 });
      c.fillRect(-width, -height, 2 * width, 2 * height * lids);
      const line = Math.min(2 * lids - 1, SHUT_LINE) * height;
      c.beginPath();
      c.moveTo(-width, line);
      c.quadraticCurveTo(0, line + SAG * height * lids, width, line);
      c.stroke();
    });
  }
};
