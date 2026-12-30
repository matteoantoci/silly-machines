import { PLATE, STAGE } from '../../../model/stage';
import { menuAt } from '../../../model/touch';
import { PART_DRAWINGS } from '../../parts';
import { box, clamp, fillBox, style, within, type Brush } from './brush';
import { HINT } from './colours';
import { drawGap } from './gap';
import { gapPulse, swell } from './pulse';
import type { Hint, LevelState } from '../../../model/level-state';

const FRAME = 6;
const CREAM = '#fffaf0';
const POP_SECONDS = 0.18;
const BEYOND = 2000;

interface OpenMenu {
  readonly state: LevelState;
  readonly hint: Hint | null;
  readonly now: number;
}

const drawPlate = (brush: Brush, spot: { left: number; top: number }, isCurrent: boolean): void => {
  const { size } = PLATE;
  style(brush.c, {
    fillStyle: isCurrent ? '#ffdf9e' : '#f3e6cf',
    strokeStyle: isCurrent ? HINT : '#dcc4a0',
    lineWidth: isCurrent ? 4 : 2,
  });
  box(brush, { x: spot.left, y: spot.top, width: size, height: size, round: 17 });
  brush.c.fill();
  brush.c.stroke();
};

const drawOpenGap = (brush: Brush, { state, hint, now }: OpenMenu): void => {
  const index = state.menu?.gap ?? -1;
  const gap = state.level.gaps[index];
  const part = state.placement[index];
  drawGap(brush, index, { state, hint, now });
  if (gap && part) {
    swell(brush, { x: gap.x, y: gap.base, pulse: gapPulse(hint, index, now) }, () =>
      within(brush, { x: gap.x, y: gap.base }, () => PART_DRAWINGS[part].draw(brush, null))
    );
  }
};

const drawPointer = ({ c }: Brush, x: number, edge: { y: number; tip: number }): void => {
  style(c, { fillStyle: CREAM });
  c.beginPath();
  c.moveTo(x - 11, edge.y);
  c.lineTo(x, edge.tip);
  c.lineTo(x + 11, edge.y);
  c.fill();
};

export const drawMenu = (brush: Brush, open: OpenMenu): void => {
  const { state, now } = open;
  const { level, placement, menu } = state;
  const gap = menu && level.gaps[menu.gap];
  if (!gap) {
    return;
  }
  const { left, top, width, isBelow, plates } = menuAt(level, gap);
  const current = placement[menu.gap] ?? null;
  const u = clamp((now - menu.openedAt) / POP_SECONDS);
  const pop = 0.8 + 0.2 * u + 0.06 * Math.sin(u * Math.PI);
  const edge = isBelow ? top - FRAME + 1 : top + PLATE.size + FRAME - 1;
  style(brush.c, { fillStyle: 'rgba(80,55,30,.2)' });
  brush.c.fillRect(-BEYOND, -BEYOND, STAGE.width + 2 * BEYOND, STAGE.height + 2 * BEYOND);
  drawOpenGap(brush, open);
  within(brush, { x: gap.x, y: edge, scale: [pop, pop] }, () => {
    brush.c.translate(-gap.x, -edge);
    drawPointer(brush, gap.x, { y: edge, tip: edge + (isBelow ? -9 : 9) });
    const frame = { x: left - FRAME, y: top - FRAME, width: width + 2 * FRAME, height: PLATE.size + 2 * FRAME };
    fillBox(brush, { ...frame, round: 22 }, CREAM);
    for (const plate of plates) {
      drawPlate(brush, { left: plate.left, top }, plate.part === current);
      within(brush, { x: plate.left + PLATE.size / 2, y: top + PLATE.size - 13 }, () =>
        PART_DRAWINGS[plate.part].job.draw(brush, now)
      );
    }
  });
};
