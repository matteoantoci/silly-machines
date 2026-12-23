import { BUTTON } from '../../../model/piece-sizes';
import { backgroundOf } from '../../look';
import { fillBox, fillDisc, line, shade, style, type Brush } from './brush';
import { DARK_WOOD, LIGHT_WOOD, MAT_RED, METAL, POWER, WOOD_SHADOW } from './colours';
import { drawPlank } from './plank';
import { drawWater } from './tub';
import { drawWall } from './wall';
import { drawWire, type Wire } from './wire';
import type { Level, Piece } from '../../../model/level';
import type { View } from '../../stage/fit';

type Ramp = Extract<Piece, { kind: 'ramp' }>;

type Mat = Extract<Piece, { kind: 'mat' }>;

const THREADS = [
  [-1, -1.5],
  [-1, 1.5],
  [1, -1.5],
  [1, 1.5],
] as const;
const PINS = [0.25, 0.82] as const;

const drawBackground = ({ c, sprites }: Brush, level: Level, view: View): void => {
  const picture = sprites.picture(backgroundOf(level));
  const width = view.width / view.scale;
  const height = view.height / view.scale;
  const left = -view.left / view.scale;
  const top = -view.top / view.scale;
  const cover = Math.max(width / picture.naturalWidth, height / picture.naturalHeight);
  const w = picture.naturalWidth * cover;
  const h = picture.naturalHeight * cover;
  style(c, { imageSmoothingQuality: 'high', fillStyle: 'rgba(255,250,238,.18)' });
  c.drawImage(picture, left + (width - w) / 2, top + (height - h) / 2, w, h);
  c.fillRect(left, top, width, height);
};

const drawRamp = (brush: Brush, { from, to }: Ramp): void => {
  const bar = (right: number, down: number): readonly (readonly [number, number])[] => [
    [from.x + right, from.y + down],
    [to.x + right, to.y + down],
  ];
  line(brush, bar(4, 13), { strokeStyle: WOOD_SHADOW, lineWidth: 10 });
  line(brush, bar(0, 5), { strokeStyle: DARK_WOOD, lineWidth: 9 });
  line(brush, bar(0, 3), { strokeStyle: LIGHT_WOOD, lineWidth: 5 });
  for (const share of PINS) {
    const x = from.x + (to.x - from.x) * share;
    const y = from.y + (to.y - from.y) * share + 5;
    fillDisc(brush, { x, y, radius: 2.2 }, DARK_WOOD);
  }
};

const drawMat = (brush: Brush, { x, base, width }: Mat): void => {
  shade(brush, { x, y: base + 2, width: width * 1.08 }, 0.12);
  for (const [side, thread] of THREADS) {
    const end = x + (side * width) / 2;
    line(
      brush,
      [
        [end - side * 3, base + thread],
        [end + side * 6, base + thread + 0.5],
      ],
      { strokeStyle: LIGHT_WOOD, lineWidth: 2 }
    );
  }
  fillBox(brush, { x: x - width / 2, y: base - 4, width, height: 8, round: 4 }, MAT_RED);
  fillBox(brush, { x: x - width / 2 + 8, y: base - 1.5, width: width - 16, height: 3, round: 1.5 }, POWER);
};

const drawButtonPost = (brush: Brush, { x, base }: Extract<Piece, { kind: 'button' }>): void =>
  fillBox(brush, { x, y: base - BUTTON.height, width: BUTTON.post, height: BUTTON.height, round: 3 }, METAL);

const drawNothing = (): void => undefined;

type DrawStill<Kind extends Piece['kind']> = (brush: Brush, piece: Extract<Piece, { kind: Kind }>) => void;

const DRAW_STILL: { readonly [Kind in Piece['kind']]: DrawStill<Kind> } = {
  shelf: drawPlank,
  ramp: drawRamp,
  wall: drawWall,
  tub: drawWater,
  mat: drawMat,
  button: drawButtonPost,
  ball: drawNothing,
  dominoes: drawNothing,
  cart: drawNothing,
  tower: drawNothing,
  wish: drawNothing,
  part: drawNothing,
  character: drawNothing,
  target: drawNothing,
};

const drawStill = <Kind extends Piece['kind']>(brush: Brush, piece: Extract<Piece, { kind: Kind }>): void =>
  DRAW_STILL[piece.kind](brush, piece);

export const drawBackdrop = (
  brush: Brush,
  level: Level,
  { view, wires }: { view: View; wires: readonly Wire[] }
): void => {
  drawBackground(brush, level, view);
  for (const piece of level.pieces) {
    drawStill(brush, piece);
  }
  for (const wire of wires) {
    drawWire(brush, wire);
  }
};
