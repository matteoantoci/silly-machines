import { PLANK } from '../../../model/piece-sizes';
import { SHELF } from '../../look';
import { fillBox, type Brush } from './brush';
import { WOOD_SHADOW } from './colours';

export const drawPlank = (brush: Brush, { left, right, y }: { left: number; right: number; y: number }): void => {
  const width = right - left;
  fillBox(brush, { x: left + 5, y: y + PLANK, width: width - 4, height: PLANK, round: 4 }, WOOD_SHADOW);
  brush.c.drawImage(brush.sprites.picture(SHELF.picture), left - 4, y - 4, width + 8, 13);
};
