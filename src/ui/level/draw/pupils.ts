import { eyesFromTheFoot, lookFrom, type EyesLook } from '../../look/pupils';
import { fillDisc, type Brush } from './brush';
import type { Point } from '../../../model/level';

const PUPIL = '#1d1a1a';

export const drawPupils = (brush: Brush, look: EyesLook, focus: Point | null): void => {
  for (const eye of eyesFromTheFoot(look)) {
    const { x, y } = lookFrom(look, eye, focus);
    fillDisc(brush, { x: eye.x + x, y: eye.y + y, radius: look.pupil.radius }, PUPIL);
  }
};
