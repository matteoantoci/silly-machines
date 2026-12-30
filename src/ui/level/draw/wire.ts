import { WIRE_SECONDS } from '../../../model/parts';
import { CIRCLE, clamp, line, style, type Brush } from './brush';
import { POWER, WIRE_GREY } from './colours';
import type { Link, Point } from '../../../model/level';
import type { Moment } from '../../../model/level-state';

const SPARK_SECONDS = 0.6;
const RAYS = Array.from({ length: 7 }, (_, i) => (i / 7) * CIRCLE);

export interface Wire {
  readonly link: Link;
  readonly path: Path2D;
  readonly length: number;
  readonly end: Point;
}

export const createWire = (link: Link): Wire => {
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curve.setAttribute('d', link.wire);
  const length = curve.getTotalLength();
  return { link, path: new Path2D(link.wire), length, end: curve.getPointAtLength(length) };
};

export const drawWire = ({ c }: Brush, { path }: Wire): void => {
  style(c, { strokeStyle: WIRE_GREY, lineWidth: 3.5 });
  c.stroke(path);
};

const drawSpark = (brush: Brush, { end }: Wire, share: number): void => {
  const reach = 6 + share * 26;
  const x = end.x + 2;
  const y = end.y - 7;
  for (const angle of RAYS) {
    const right = Math.cos(angle) * reach;
    const down = Math.sin(angle) * reach;
    line(
      brush,
      [
        [x + right / 2, y + down / 2],
        [x + right, y + down],
      ],
      { strokeStyle: `rgba(255,190,40,${1 - share})`, lineWidth: 4 }
    );
  }
};

const isAtWork = (moment: Moment | null, id: string): boolean =>
  moment !== null && (moment.run.windAt.has(id) || moment.run.pullAt.has(id));

export const drawLit = ({ c }: Brush, { path, length }: Wire, share: number): void => {
  c.save();
  style(c, { strokeStyle: POWER, lineWidth: 5 });
  c.setLineDash([length * clamp(share), length * 2]);
  c.stroke(path);
  c.restore();
};

export const drawPower = (brush: Brush, wire: Wire, moment: Moment | null): void => {
  const since = (moment?.t ?? 0) - (moment?.run.pressedAt.get(wire.link.button) ?? Infinity);
  if (since <= 0) {
    return;
  }
  drawLit(brush, wire, since / WIRE_SECONDS);
  const spark = (since - WIRE_SECONDS) / SPARK_SECONDS;
  if (spark > 0 && spark < 1 && !isAtWork(moment, wire.link.to)) {
    drawSpark(brush, wire, spark);
  }
};
