import { GAP_BOX } from '../../../model/stage';
import { gapCentre } from '../../../model/touch';
import { PART_DRAWINGS } from '../../parts';
import { box, line, style, type Box, type Brush } from './brush';
import { GAP_EDGE, HINT } from './colours';
import { drawRing, gapPulse, swell } from './pulse';
import type { Gap } from '../../../model/level';
import type { Hint, LevelState } from '../../../model/level-state';
import type { Part } from '../../../model/parts';

const ROUND = 14;

const boxOf = ({ x, base }: Gap, part: Part | null): Box => {
  const width = Math.max(GAP_BOX.width, part ? PART_DRAWINGS[part].look.width : 0);
  const height = Math.max(GAP_BOX.height, part ? PART_DRAWINGS[part].look.height : 0);
  return { x: x - width / 2, y: base - GAP_BOX.foot - height, width, height, round: ROUND };
};

const drawEmptyBox = (brush: Brush, gap: Gap, isActive: boolean): void => {
  const { c } = brush;
  const { x, base } = gap;
  const colour = isActive ? HINT : GAP_EDGE;
  style(c, { fillStyle: 'rgba(255,255,255,.6)', strokeStyle: colour, lineWidth: isActive ? 4 : 3 });
  c.setLineDash([8, 6]);
  box(brush, boxOf(gap, null));
  c.fill();
  c.stroke();
  c.setLineDash([]);
  const middle = base - 34;
  const plus = { strokeStyle: colour, lineWidth: 6 };
  line(
    brush,
    [
      [x - 11, middle],
      [x + 11, middle],
    ],
    plus
  );
  line(
    brush,
    [
      [x, middle - 11],
      [x, middle + 11],
    ],
    plus
  );
};

export const drawGap = (
  brush: Brush,
  index: number,
  { state, hint, now }: { state: LevelState; hint: Hint | null; now: number }
): void => {
  const gap = state.level.gaps[index];
  if (!gap) {
    return;
  }
  const part = state.placement[index] ?? null;
  const pulse = gapPulse(hint, index, now);
  drawRing(brush, boxOf(gap, part), pulse);
  if (part === null) {
    const isActive = state.stop === index || state.menu?.gap === index || pulse !== null;
    swell(brush, { ...gapCentre(gap), pulse }, () => drawEmptyBox(brush, gap, isActive));
  }
};
