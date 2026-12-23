import { TUB } from '../../../model/piece-sizes';
import { clamp, fillBox, fillDisc, shade, style, within, type Brush } from './brush';
import { DARK_WOOD, METAL, WATER, WOOD } from './colours';
import type { Piece } from '../../../model/level';
import type { Moment } from '../../../model/level-state';

type Tub = Extract<Piece, { kind: 'tub' }>;

const BOARDS = 8;
const SPLASH_SECONDS = 0.8;
const DROPS = Array.from({ length: 11 }, (_, i) => ({
  right: (i - 5) * 26,
  up: 190 + ((i * 37) % 5) * 28,
  radius: 2.5 + ((i * 7) % 3),
}));
const FALL = 520;

export const drawWater = (brush: Brush, { left, right, base }: Tub): void => {
  const { c } = brush;
  shade(brush, { x: (left + right) / 2, y: base, width: right - left });
  style(c, { fillStyle: DARK_WOOD });
  c.beginPath();
  c.ellipse((left + right) / 2, base - TUB.height, (right - left) / 2, 7, 0, 0, 2 * Math.PI);
  c.fill();
  style(c, { fillStyle: WATER });
  c.beginPath();
  c.ellipse((left + right) / 2, base - TUB.height + 1.5, (right - left) / 2 - 5, 5, 0, 0, 2 * Math.PI);
  c.fill();
};

const drawSplash = (brush: Brush, spot: { x: number; y: number }, since: number): void => {
  if (since < 0 || since > SPLASH_SECONDS) {
    return;
  }
  within(brush, { ...spot, alpha: clamp((SPLASH_SECONDS - since) * 5) }, () => {
    for (const { right, up, radius } of DROPS) {
      fillDisc(brush, { x: right * since, y: -up * since + FALL * since * since, radius }, WATER);
    }
  });
};

const drawBoards = ({ c }: Brush, { left, right, base }: Tub): void => {
  const top = base - TUB.height;
  const middle = (left + right) / 2;
  const half = (right - left) / 2;
  style(c, { fillStyle: WOOD, strokeStyle: DARK_WOOD, lineWidth: 1.5 });
  c.beginPath();
  c.moveTo(left, top);
  c.quadraticCurveTo(middle, top + 14, right, top);
  c.lineTo(right - 8, base);
  c.lineTo(left + 8, base);
  c.closePath();
  c.fill();
  for (let i = 1; i < BOARDS; i += 1) {
    const side = (2 * i) / BOARDS - 1;
    c.beginPath();
    c.moveTo(middle + half * side, top + 7 * (1 - side * side));
    c.lineTo(middle + (half - 8) * side, base);
    c.stroke();
  }
};

export const drawTub = (brush: Brush, tub: Tub, moment: Moment | null): void => {
  const { left, right, base } = tub;
  const top = base - TUB.height;
  for (const { at, x } of moment?.run.splashes.get(tub.id) ?? []) {
    drawSplash(brush, { x, y: top }, (moment?.t ?? 0) - at);
  }
  drawBoards(brush, tub);
  fillBox(brush, { x: left + 2, y: top + 13, width: right - left - 4, height: 5, round: 2 }, METAL);
  fillBox(brush, { x: left + 6, y: base - 11, width: right - left - 12, height: 5, round: 2 }, METAL);
};
