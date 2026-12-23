import { within, shade, type Brush } from '../level/draw/brush';
import { drawJob, drawStanding } from '../level/draw/job';
import { drawPupils } from '../level/draw/pupils';
import { ELBOW, PALM, POCKET, PROFESSOR } from '../look/professor';
import { showAt } from './show';
import type { Point } from '../../model/level';
import type { Part } from '../../model/parts';

type Show = ReturnType<typeof showAt>;

const FOOT = { x: 232, y: 374 } as const;
const SPOT = { x: 580, y: 330 } as const;
const PROFESSOR_SCALE = 2.2;
export const PART_SCALE = 2.6;
const IN_THE_POCKET = 0.1;
const ON_THE_PALM = 0.44;
const SLIM_IN_THE_POCKET = 0.24;
const FLIGHT = 70;
const FAR = 1000;

const { width, height } = PROFESSOR;

const fromTheFoot = ({ x, y }: Point): Point => ({ x: (x - 0.5) * width, y: (y - 1) * height });

const elbow = fromTheFoot(ELBOW);
const palm = fromTheFoot(PALM);
const pocket = fromTheFoot(POCKET);
const RAISED = Math.atan2(palm.y - elbow.y, palm.x - elbow.x);
const REACH = Math.hypot(palm.x - elbow.x, palm.y - elbow.y);
const INTO_THE_POCKET = Math.PI / 2 - RAISED;

const onStage = ({ x, y }: Point): Point => ({ x: FOOT.x + x * PROFESSOR_SCALE, y: FOOT.y + y * PROFESSOR_SCALE });

const handOf = ({ turn, length }: Show['arm']): Point => {
  const angle = RAISED + turn * INTO_THE_POCKET;
  return { x: elbow.x + Math.cos(angle) * REACH * length, y: elbow.y + Math.sin(angle) * REACH * length };
};

const flightOf = (landed: number): { spot: Point; scale: number } => {
  const from = onStage(palm);
  const scale = ON_THE_PALM * PROFESSOR_SCALE;
  return {
    spot: {
      x: from.x + (SPOT.x - from.x) * landed,
      y: from.y + (SPOT.y - from.y) * landed ** 2 - FLIGHT * 4 * landed * (1 - landed),
    },
    scale: scale + (PART_SCALE - scale) * landed,
  };
};

const focusOf = ({ arm, landed }: Show): Point | null => {
  if (landed !== null) {
    const { x, y } = flightOf(landed).spot;
    return { x: (x - FOOT.x) / PROFESSOR_SCALE, y: (y - 60 - FOOT.y) / PROFESSOR_SCALE };
  }
  return arm.turn > 0 ? handOf(arm) : null;
};

const clipAtTheRim = ({ c }: Brush): void => {
  c.beginPath();
  c.rect(-FAR, -FAR, 2 * FAR, FAR + pocket.y);
  c.clip();
};

const drawForearm = (brush: Brush, { turn, length }: Show['arm']): void => {
  const { picture, left, top, ...share } = PROFESSOR.arm;
  const corner = fromTheFoot({ x: left, y: top });
  within(
    brush,
    { ...elbow, angle: RAISED + turn * INTO_THE_POCKET, scale: [length, 1 - SLIM_IN_THE_POCKET * turn] },
    () => {
      brush.c.rotate(-RAISED);
      brush.c.translate(corner.x - elbow.x, corner.y - elbow.y);
      brush.c.drawImage(brush.sprites.picture(picture), 0, 0, share.width * width, share.height * height);
    }
  );
};

const drawArm = (brush: Brush, part: Part, { arm, inHand }: Show): void => {
  within(brush, {}, () => {
    if (arm.isInPocket) {
      clipAtTheRim(brush);
    }
    if (inHand !== null) {
      const scale = IN_THE_POCKET + (ON_THE_PALM - IN_THE_POCKET) * inHand;
      within(brush, { ...handOf(arm), scale: [scale, scale] }, () => drawStanding(brush, part));
    }
    drawForearm(brush, arm);
  });
};

const drawProfessor = (brush: Brush, part: Part, show: Show): void => {
  shade(brush, { x: FOOT.x, y: FOOT.y - 4, width: 200 });
  within(brush, { ...FOOT, angle: show.lean, scale: [PROFESSOR_SCALE, PROFESSOR_SCALE] }, () => {
    brush.c.drawImage(brush.sprites.picture(PROFESSOR.picture), -width / 2, -height, width, height);
    drawPupils(brush, PROFESSOR, focusOf(show));
    drawArm(brush, part, show);
  });
};

const drawShownPart = (brush: Brush, part: Part, { landed, squash, job }: Show): void => {
  if (landed === null) {
    return;
  }
  const { spot, scale } = flightOf(landed);
  shade(brush, { x: SPOT.x, y: SPOT.y, width: 260 * landed }, 0.16 * landed);
  within(brush, { ...spot, scale: [scale, scale] }, () =>
    job === null ? drawStanding(brush, part, { squash }) : drawJob(brush, part, job)
  );
};

export const drawShow = (brush: Brush, part: Part, t: number): void => {
  const show = showAt(part, t);
  drawProfessor(brush, part, show);
  drawShownPart(brush, part, show);
};
