import { isElectrical, type Part } from '../../model/parts';
import { drawBall } from '../level/draw/ball';
import { clamp, within, type Brush } from '../level/draw/brush';
import { drawButtonCap, drawButtonPost } from '../level/draw/button';
import { PINK } from '../level/draw/colours';
import { drawPlank } from '../level/draw/plank';
import { createWire, drawLit, drawWire, type Wire } from '../level/draw/wire';
import { middleOf } from './spot';

const SCALE = 1.7;
const PLACE = { x: 452, y: 122 } as const;
const BUTTON_AT = { x: 84, y: 0 } as const;
const BALL = 9;
const START = 14;
const STOP = BUTTON_AT.x - 7 - BALL;
const FLOOR = 121;
const FADE_SECONDS = 0.15;
const ROLL_SECONDS = 0.45;
export const SPARK_SECONDS = 0.3;

const pathTo = (part: Part): string =>
  `M89 -6 C 150 -6 158 40 150 84 S 142 ${FLOOR} 118 ${FLOOR} H ${(middleOf(part) - PLACE.x) / SCALE}`;

export const createPowerLine = (part: Part): Wire | null =>
  isElectrical(part) ? createWire({ button: 'button', to: part, wire: pathTo(part) }) : null;

export const drawPowerLine = (brush: Brush, wire: Wire, untilPower: number): void => {
  const sincePress = SPARK_SECONDS - untilPower;
  const sinceRoll = sincePress + ROLL_SECONDS;
  const rolled = clamp(sinceRoll / ROLL_SECONDS) ** 1.5;
  within(brush, { ...PLACE, scale: [SCALE, SCALE], alpha: clamp((sinceRoll + FADE_SECONDS) / FADE_SECONDS) }, () => {
    drawWire(brush, wire);
    if (sincePress > 0) {
      drawLit(brush, wire, sincePress / SPARK_SECONDS);
    }
    drawPlank(brush, { left: 0, right: 92, y: 0 });
    drawButtonPost(brush, BUTTON_AT);
    drawButtonCap(brush, BUTTON_AT, sincePress >= 0);
    const x = START + (STOP - START) * rolled;
    drawBall(brush, { x, y: -BALL, radius: BALL, angle: (x - START) / BALL }, PINK);
  });
};
