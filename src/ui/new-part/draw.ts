import { ease } from '../../model/ease';
import { shade, within, type Brush } from '../level/draw/brush';
import { gripPicture, HELD, toyPicture, type Grip } from '../look/held';
import { PART_DRAWINGS } from '../parts';
import { onStand } from '../parts/drawing';
import { drawPowerLine } from './power';
import { showAt, type Show } from './show';
import { middleOf, PART_SCALE, SPOT } from './spot';
import type { Part } from '../../model/parts';
import type { Wire } from '../level/draw/wire';
import type { Picture } from '../professor/clips';

const FOOT = { x: 232, y: 374 } as const;
const PROFESSOR_SCALE = 2.2;
const PEEK = 15;
const PEEK_DEPTH = 0.24;
const FLIGHT = 70;

type Context = Brush['c'];

interface Flight {
  readonly landed: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

const inRadians = (degrees: number): number => (degrees * Math.PI) / 180;

const nearTheProfessor = (c: Context, draw: () => void): void => {
  c.save();
  c.translate(FOOT.x, FOOT.y);
  c.scale(PROFESSOR_SCALE, PROFESSOR_SCALE);
  draw();
  c.restore();
};

const drawPeek = (brush: Brush, part: Part): void => {
  const toy = brush.sprites.picture(toyPicture(part));
  const share = PEEK / Math.max(toy.naturalWidth, toy.naturalHeight);
  const [width, height] = [toy.naturalWidth * share, toy.naturalHeight * share];
  within(brush, { x: HELD.peek.x, y: HELD.peek.y }, () => {
    brush.c.beginPath();
    brush.c.rect(-PEEK, -2 * PEEK, 2 * PEEK, 2 * PEEK);
    brush.c.clip();
    within(brush, { y: -PEEK_DEPTH * PEEK, angle: inRadians(HELD.parts[part].peekAngle) }, () =>
      brush.c.drawImage(toy, -width / 2, -height / 2, width, height)
    );
  });
};

const drawGrip = (brush: Brush, part: Part, { x, y, angle }: Grip): void => {
  const { left, top, width, height } = HELD.parts[part].grip;
  within(brush, { x, y, angle: inRadians(angle) }, () =>
    brush.c.drawImage(brush.sprites.picture(gripPicture(part)), left, top, width, height)
  );
};

const startOfTheFlight = (part: Part, isActing: boolean): Omit<Flight, 'landed'> => {
  const { left, top, width, height } = isActing
    ? HELD.parts[part].part
    : { left: HELD.peek.x, top: HELD.peek.y, width: 0, height: 0 };
  return {
    x: FOOT.x + (left + width / 2) * PROFESSOR_SCALE,
    y: FOOT.y + (top + height) * PROFESSOR_SCALE,
    width: width * PROFESSOR_SCALE,
    height: height * PROFESSOR_SCALE,
  };
};

const flightOf = (part: Part, landed: number, isActing: boolean): Flight => {
  const from = startOfTheFlight(part, isActing);
  const {
    stand: { size },
    look: { width, height },
  } = PART_DRAWINGS[part];
  return {
    landed,
    x: mix(from.x, middleOf(part), landed),
    y: mix(from.y, SPOT.y, landed ** 2) - FLIGHT * 4 * landed * (1 - landed),
    width: mix(from.width, width * size * PART_SCALE, landed),
    height: mix(from.height, height * size * PART_SCALE, landed),
  };
};

const drawShadow = (brush: Brush, { x, width, landed }: Flight): void => {
  shade(brush, { x, y: SPOT.y - 2, width: width * mix(0.7, 1.18, landed) }, 0.16 * landed);
  shade(brush, { x, y: SPOT.y - 1, width: width * 0.9 }, 0.2 * ease(landed, 0.8, 1));
};

const drawOnTheFloor = (brush: Brush, part: Part, { job, squash }: Show): void => {
  const { stand, draw, job: ownJob } = PART_DRAWINGS[part];
  if (job === null) {
    onStand(brush, { ...stand, squash }, () => draw(brush, null));
  } else {
    ownJob.draw(brush, job);
  }
};

const drawFlight = (brush: Brush, part: Part, { x, y, width, height, landed }: Flight): void => {
  const { picture, height: standing } = PART_DRAWINGS[part].look;
  within(brush, { x, y }, () => {
    within(brush, { alpha: 1 - ease(landed, 0.55, 0.95) }, () =>
      brush.c.drawImage(brush.sprites.picture(toyPicture(part)), -width / 2, -height, width, height)
    );
    within(brush, { alpha: ease(landed, 0.2, 0.6) }, () =>
      brush.c.drawImage(brush.sprites.sprite(picture, standing), -width / 2, -height, width, height)
    );
  });
};

export const drawProfessor = (c: Context, { image, left, top, width, height }: Picture): void =>
  nearTheProfessor(c, () => c.drawImage(image, left, top, width, height));

export const drawShow = (
  brush: Brush,
  part: Part,
  { t, isActing, wire }: { readonly t: number; readonly isActing: boolean; readonly wire: Wire | null }
): void => {
  const show = showAt(part, t);
  const { peeks, grip, landed, untilPower } = show;
  if (isActing) {
    nearTheProfessor(brush.c, () => {
      if (peeks) {
        drawPeek(brush, part);
      }
      if (grip) {
        drawGrip(brush, part, grip);
      }
    });
  }
  if (landed === null) {
    return;
  }
  if (wire) {
    drawPowerLine(brush, wire, untilPower);
  }
  const flight = flightOf(part, landed, isActing);
  drawShadow(brush, flight);
  if (landed < 1) {
    drawFlight(brush, part, flight);
    return;
  }
  within(brush, { ...SPOT, scale: [PART_SCALE, PART_SCALE] }, () => drawOnTheFloor(brush, part, show));
};
