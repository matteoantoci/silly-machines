import { CART_BODY, DOMINO, POST } from '../../../model/piece-sizes';
import { CART } from '../../look';
import { WISHES } from '../../look/wishes';
import { drawBall } from './ball';
import { fillBox, shade, stand, style, within, type Brush } from './brush';
import { drawButtonCap } from './button';
import { BLUE, DARK_WOOD, DOMINOES, METAL, PINK, STEEL, WOOD } from './colours';
import { ballHop, drawWishGlow, wishHop } from './guide';
import { drawPlacedPart } from './part';
import { drawPlank } from './plank';
import { drawTub } from './tub';
import type { Piece } from '../../../model/level';
import type { Scene } from './scene';

const colourOf = (isHeld: boolean, isSteel: boolean): typeof PINK | typeof BLUE | typeof STEEL => {
  if (isSteel) {
    return STEEL;
  }
  return isHeld ? PINK : BLUE;
};

type Kind = 'button' | 'tower' | 'cart' | 'part' | 'dominoes' | 'ball' | 'wish' | 'tub';
export type MovingPiece = Extract<Piece, { kind: Kind }>;
type DrawOf<Name extends Kind> = (brush: Brush, piece: Extract<MovingPiece, { kind: Name }>, scene: Scene) => void;

const REST = { x: 0, y: 0, angle: 0 } as const;

const drawTower: DrawOf<'tower'> = (brush, { id, x, base, top, left, right }, { positions }) => {
  const { c } = brush;
  const height = base - top;
  within(brush, { x, y: base, angle: (positions[id] ?? REST).angle }, () => {
    fillBox(brush, { x: -POST / 2, y: 5 - height, width: POST, height: height - 5, round: 4 }, DARK_WOOD);
    style(c, { fillStyle: WOOD });
    c.fillRect(-3.5, 8 - height, 4, height - 12);
    drawPlank(brush, { left, right, y: -height });
  });
  style(c, { fillStyle: METAL });
  c.beginPath();
  c.arc(x, base, 9, Math.PI, 0);
  c.fill();
};

const drawDominoes: DrawOf<'dominoes'> = (brush, { id, count }, { positions }) => {
  for (let i = 0; i < count; i += 1) {
    within(brush, positions[`${id}-${i}`] ?? REST, () => {
      const colour = DOMINOES[i % DOMINOES.length] ?? DOMINOES[0];
      fillBox(brush, { x: -DOMINO.width / 2, y: -DOMINO.height, ...DOMINO, round: 2.5 }, colour);
      style(brush.c, { fillStyle: 'rgba(255,255,255,.35)' });
      brush.c.fillRect(-2.5, -31, 2, 28);
    });
  }
};

const DRAW: { readonly [Name in Kind]: DrawOf<Name> } = {
  button: (brush, { id, x, base }, { moment }) => {
    const isPressed = moment !== null && moment.t >= (moment.run.pressedAt.get(id) ?? Infinity);
    drawButtonCap(brush, { x, y: base }, isPressed);
  },
  tower: drawTower,
  cart: (brush, { id, base }, { positions }) => {
    const pose = positions[id] ?? REST;
    shade(brush, { x: pose.x, y: base, width: CART_BODY.width });
    within(brush, pose, () => stand(brush, CART));
  },
  part: drawPlacedPart,
  tub: (brush, tub, { moment }) => drawTub(brush, tub, moment),
  dominoes: drawDominoes,
  ball: (brush, { id, radius, isHeld, isSteel = false }, { positions, state, now }) => {
    const pose = positions[id] ?? REST;
    const up = isHeld ? ballHop(state, now) : 0;
    drawBall(brush, { ...pose, y: pose.y - up, radius }, colourOf(isHeld, isSteel));
  },
  wish: (brush, { id }, { positions, ending, state, now }) => {
    if (!ending.isWishHidden) {
      const { x, y, angle } = positions[id] ?? REST;
      const hop = wishHop(state, now);
      drawWishGlow(brush, { x, y }, hop);
      within(brush, { x, y: y - hop.up, angle: angle + hop.angle }, () => stand(brush, WISHES[id], { x: 0, y: 1 }));
    }
  },
};

export const BEHIND_THE_CHARACTER = ['button', 'tower'] as const;
export const UNDER_THE_PARTS = ['cart', 'part'] as const;
export const IN_FRONT = ['dominoes', 'ball', 'wish', 'tub'] as const;

export const layerOf = (pieces: readonly Piece[], kinds: readonly Kind[]): readonly MovingPiece[] =>
  kinds.flatMap((kind) => pieces.filter((piece): piece is MovingPiece => piece.kind === kind));

const drawPiece = <Name extends Kind>(brush: Brush, piece: Extract<MovingPiece, { kind: Name }>, scene: Scene): void =>
  DRAW[piece.kind](brush, piece, scene);

export const drawLayer = (brush: Brush, layer: readonly MovingPiece[], scene: Scene): void => {
  for (const piece of layer) {
    drawPiece(brush, piece, scene);
  }
};
