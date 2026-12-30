import { BUTTON } from '../../../model/piece-sizes';
import { fillBox, type Brush } from './brush';
import { BUTTON_RED, METAL } from './colours';
import type { Point } from '../../../model/level';

export const drawButtonPost = (brush: Brush, { x, y }: Point): void =>
  fillBox(brush, { x, y: y - BUTTON.height, width: BUTTON.post, height: BUTTON.height, round: 3 }, METAL);

export const drawButtonCap = (brush: Brush, { x, y }: Point, isPressed: boolean): void =>
  fillBox(brush, { x: x - (isPressed ? 3 : 7), y: y - 21, width: 9, height: 16, round: 4 }, BUTTON_RED);
