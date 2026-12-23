import { GAP_BOX } from '../../../model/stage';
import { box, line, style, type Brush } from './brush';
import { GAP_EDGE, HINT } from './colours';
import type { Gap } from '../../../model/level';
import type { LevelState } from '../../../model/level-state';

interface GapLook {
  readonly isActive: boolean;
  readonly pulse: number;
}

const drawBox = (brush: Brush, { x, base }: Gap, { isActive, pulse }: GapLook): void => {
  const { c } = brush;
  const { width, height, foot } = GAP_BOX;
  const grow = pulse * (isActive ? 4 : 2);
  const colour = isActive ? HINT : GAP_EDGE;
  const top = base - foot - height;
  style(c, { fillStyle: `rgba(255,255,255,${0.5 + 0.2 * pulse})`, strokeStyle: colour, lineWidth: isActive ? 4 : 3 });
  c.setLineDash([8, 6]);
  box(brush, { x: x - width / 2 - grow, y: top - grow, width: width + grow * 2, height: height + grow, round: 14 });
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

export const drawEmptyGap = (brush: Brush, index: number, { state, now }: { state: LevelState; now: number }): void => {
  const gap = state.level.gaps[index];
  if (!gap || state.placement[index] !== null) {
    return;
  }
  const isActive = state.stop === index || state.menu?.gap === index;
  const pulse = state.phase.kind === 'build' ? 0.5 + 0.5 * Math.sin(now * (isActive ? 6 : 2.4) + index) : 0;
  drawBox(brush, gap, { isActive, pulse });
};
