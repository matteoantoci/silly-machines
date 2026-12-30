import { gapId, type Level, type Piece, type Placement, type Point } from '../level';
import { PARTS } from '../parts';
import { BUTTON, CART_BODY, DOMINO, MAT, PLANK, POST, RAMP, TUB } from '../piece-sizes';
import { STAGE } from '../stage';
import { METAL_WISHES, WISH_SHAPES } from '../wishes';
import { base, block, fixture, type BodyPlan } from './body-plan';
import { MATERIALS } from './material';
import type { Shape } from './shape';

type PlanOf<Kind extends Piece['kind']> = (piece: Extract<Piece, { kind: Kind }>) => readonly BodyPlan[];

const FOOT_STOP = { width: 2, height: 3, distance: 1.2 } as const;

const planPart: PlanOf<'part'> = ({ id, part, x, base: y, starts }) => {
  const { shapes, movesOn } = PARTS[part];
  const motion = movesOn.includes(starts) ? 'free' : 'fixed';
  return [{ ...base, id, material: MATERIALS[part], motion, x, y, shapes, part: { name: part, starts } }];
};

const leftsOf = ({ first, step, count }: Extract<Piece, { kind: 'dominoes' }>): readonly number[] =>
  Array.from({ length: count }, (_, i) => first + i * step);

const planDomino = (id: string, tone: number, { x, y }: Point): BodyPlan => ({
  ...base,
  id,
  material: MATERIALS.domino,
  x,
  y,
  shapes: [block(0, -DOMINO.height / 2, DOMINO)],
  tone,
});

const planDominoes: PlanOf<'dominoes'> = (row) =>
  leftsOf(row).map((left, tone) => planDomino(`${row.id}-${tone}`, tone, { x: left + DOMINO.width / 2, y: row.base }));

const frameOf = (piece: Piece): readonly Shape[] => {
  if (piece.kind === 'ramp') {
    const { from, to } = piece;
    return [{ form: 'outline', points: [from, to, { x: to.x, y: to.y + RAMP }, { x: from.x, y: from.y + RAMP }] }];
  }
  if (piece.kind === 'shelf') {
    const { left, right, y } = piece;
    return [block((left + right) / 2, y + PLANK / 2, { width: right - left, height: PLANK })];
  }
  if (piece.kind === 'wall') {
    const { left, right, top, base: foot } = piece;
    return [block((left + right) / 2, (top + foot) / 2, { width: right - left, height: foot - top })];
  }
  if (piece.kind === 'dominoes') {
    return leftsOf(piece).map((left) =>
      block(left + DOMINO.width + FOOT_STOP.distance, piece.base - FOOT_STOP.height / 2, FOOT_STOP)
    );
  }
  return [];
};

const planTub: PlanOf<'tub'> = ({ id, left, right, base: foot }) => {
  const side = { width: TUB.side, height: TUB.height };
  return [
    fixture(
      id,
      [
        block(left + TUB.side / 2, foot - TUB.height / 2, side),
        block(right - TUB.side / 2, foot - TUB.height / 2, side),
        block((left + right) / 2, foot - TUB.water / 2, { width: right - left, height: TUB.water }),
      ],
      { material: MATERIALS.tub }
    ),
  ];
};

const planTower: PlanOf<'tower'> = ({ id, x, base: y, top, left, right, tilt }) => {
  const post = y - top - PLANK;
  return [
    {
      ...base,
      id,
      material: MATERIALS.tower,
      layer: 'tower',
      x,
      y,
      shapes: [
        block(0, -post / 2, { width: POST, height: post }),
        block((left + right) / 2, top - y + PLANK / 2, { width: right - left, height: PLANK }),
      ],
      hinge: tilt,
    },
  ];
};

const PLANS: { readonly [Kind in Piece['kind']]: PlanOf<Kind> } = {
  ramp: () => [],
  shelf: () => [],
  wall: () => [],
  button: ({ id, x, base: y }) => [
    fixture(
      id,
      [
        block(x + BUTTON.left + BUTTON.width / 2, y - BUTTON.height / 2, {
          width: BUTTON.width,
          height: BUTTON.height,
        }),
      ],
      { material: MATERIALS.button }
    ),
  ],
  ball: ({ id, x, y, radius, isHeld, isSteel = false }) => [
    {
      ...base,
      id,
      material: isSteel ? MATERIALS.steel : MATERIALS.ball,
      isMetal: isSteel,
      motion: isHeld ? 'held' : 'free',
      x,
      y,
      shapes: [{ form: 'disc', x: 0, y: 0, radius }],
    },
  ],
  dominoes: planDominoes,
  cart: ({ id, x, base: y }) => [
    {
      ...base,
      id,
      material: MATERIALS.cart,
      isOnWheels: true,
      x,
      y,
      shapes: [
        block(CART_BODY.right, -14, { width: CART_BODY.width, height: CART_BODY.height }),
        { form: 'disc', x: -8, y: -9, radius: 9 },
        { form: 'disc', x: 22, y: -9, radius: 9 },
      ],
    },
  ],
  tower: planTower,
  wish: ({ id, x, base: y }) => [
    { ...base, id, material: MATERIALS.wish, isMetal: METAL_WISHES.has(id), x, y, shapes: WISH_SHAPES[id] },
  ],
  tub: planTub,
  mat: ({ id, x, base: y, width }) => [
    fixture(id, [block(x, y - MAT / 2, { width, height: MAT })], { material: MATERIALS.target }),
  ],
  part: planPart,
  character: ({ discs }) => [
    fixture(
      'character',
      discs.map(({ x, y, radius }) => ({ form: 'disc', x, y, radius })),
      { layer: 'ground' }
    ),
  ],
  target: ({ id, x, y, width, height }) => [
    {
      ...base,
      id,
      material: MATERIALS.target,
      motion: 'carried',
      x,
      y,
      shapes: [block(0, height / 2, { width, height, round: 4 })],
    },
  ],
};

const planPiece = <Kind extends Piece['kind']>(piece: Extract<Piece, { kind: Kind }>): readonly BodyPlan[] =>
  PLANS[piece.kind](piece);

const FLOOR = block(STAGE.width / 2, STAGE.floor + 30, { width: 1000, height: 60 });
const WALL = block(10, 100, { width: 20, height: 600 });

export const planBodies = ({ pieces, gaps }: Level, placement: Placement): readonly BodyPlan[] => [
  fixture('floor', [FLOOR], { layer: 'ground' }),
  fixture('frame', [WALL, ...pieces.flatMap(frameOf)]),
  ...pieces.flatMap((piece) => planPiece(piece)),
  ...gaps.flatMap(({ x, base: ground, starts }, i) => {
    const part = placement[i];
    return part ? planPart({ kind: 'part', id: gapId(i), part, x, base: ground, starts }) : [];
  }),
];
