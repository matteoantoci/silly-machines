import { PART_DRAWINGS } from '../../parts';
import { shade, within, type Brush } from './brush';
import type { Moment } from '../../../model/level-state';
import type { Part } from '../../../model/parts';
import type { Positions } from '../../../model/run';

interface PlacedPart {
  readonly id: string;
  readonly part: Part;
  readonly base: number;
}

export const drawPlacedPart = (
  brush: Brush,
  { id, part, base }: PlacedPart,
  { positions, moment }: { positions: Positions; moment: Moment | null }
): void => {
  const pose = positions[id];
  if (!pose) {
    return;
  }
  const { look, draw } = PART_DRAWINGS[part];
  shade(brush, { x: pose.x, y: base, width: look.width * 0.9 });
  within(brush, pose, () => draw(brush, moment && { ...moment, id }));
};
