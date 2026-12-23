import { nameOf, type Level } from '../level';
import { run } from '../run';
import { findingIf, type Finding } from './fault';
import type { PlacementRun } from './motion';

const NUDGE = 0.5;
const SIDES = [-NUDGE, NUDGE] as const;
const NUDGES = SIDES.flatMap((ball) => SIDES.map((parts) => ({ ball, parts })));

const nudged = (level: Level, { ball, parts }: (typeof NUDGES)[number]): Level => ({
  ...level,
  gaps: level.gaps.map((gap) => ({ ...gap, x: gap.x + parts })),
  pieces: level.pieces.map((piece) =>
    piece.kind === 'ball' && piece.isHeld ? { ...piece, x: piece.x + ball } : piece
  ),
});

const outcomeOf = ({ stoppedAt }: PlacementRun['run']): string =>
  stoppedAt === null ? 'wins' : `stops at gap ${stoppedAt}`;

export const checkNudges = (level: Level, { placement, run: exact }: PlacementRun): readonly Finding[] =>
  NUDGES.flatMap((nudge) => {
    const outcome = outcomeOf(run(nudged(level, nudge), placement));
    return findingIf(
      outcome !== outcomeOf(exact),
      'sensitive',
      `${nameOf(placement)}: ${outcome} with the ball at ${nudge.ball} and the parts at ${nudge.parts}`
    );
  });
