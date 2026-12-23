import { clamp, style, within, type Brush } from './brush';
import { drawSoap } from './soap';
import type { Point } from '../../../model/level';
import type { Effect, Shred } from '../../look/clips';

type Burst = Extract<Effect, { kind: 'burst' }>;
type Landing = Extract<Effect, { kind: 'landing' }>;

interface Flight {
  readonly from: Point;
  readonly age: number;
  readonly spread: number;
  readonly u: number;
  readonly v: number;
  readonly index: number;
}

const LANDING_SECONDS = 2.1;

const chance = (seed: number, size: number): number => {
  const value = Math.sin(seed) * size;
  return value - Math.floor(value);
};

const paper = ({ c }: Brush, edge: string): void => {
  style(c, { fillStyle: '#fff', strokeStyle: edge, lineWidth: 1.2 });
  c.beginPath();
};

const drawFlyingTissue = (brush: Brush, { from, age, spread, u, v, index }: Flight): void => {
  const { c } = brush;
  const x = from.x - spread * (120 + u * 560) * 0.8 + Math.sin(age * 3 + index) * 8;
  const y = from.y - spread * (60 + v * 150) + age * age * 22;
  const angle = Math.sin(age * 4 + index) * 0.9;
  within(brush, { x, y, angle, scale: [1, 0.55 + 0.45 * Math.sin(age * 6 + index)] }, () => {
    paper(brush, 'rgba(140,150,170,.5)');
    c.moveTo(-10, -7);
    c.quadraticCurveTo(0, -11, 10, -7);
    c.quadraticCurveTo(8, 1, 11, 8);
    c.quadraticCurveTo(0, 5, -10, 8);
    c.closePath();
    c.fill();
    c.stroke();
  });
};

const drawFlyingSoap = (brush: Brush, { from, age, spread, u, v, index }: Flight): void => {
  const x = from.x - spread * (120 + u * 560) + Math.sin(age * 3 + index) * 8;
  const y = from.y + (((u * 7919) % 1) - 0.55) * 260 * spread - age * 22;
  drawSoap(brush, { x, y, radius: (5 + v * 17) * clamp(age * 4) }, clamp((3.4 + u - age) * 3));
};

const FLY: Readonly<Record<Shred, (brush: Brush, flight: Flight) => void>> = {
  tissue: drawFlyingTissue,
  soap: drawFlyingSoap,
};

const drawShred = (
  brush: Brush,
  shred: Burst['shreds'][number] | undefined,
  { index, seconds }: { index: number; seconds: number }
): void => {
  const u = chance(index * 127.1, 43_758.5453);
  const v = chance(index * 311.7, 24_634.6345);
  const age = seconds - v * 0.5;
  if (shred && age > 0) {
    FLY[shred.shape](brush, { from: shred.from, age, spread: 1 - Math.exp(-age * 1.5), u, v, index });
  }
};

const drawBurst = (brush: Brush, { count, shreds }: Burst, seconds: number): void => {
  for (let index = 0; index < count; index += 1) {
    drawShred(brush, shreds[index % shreds.length], { index, seconds });
  }
};

const drawLanding = (brush: Brush, { on }: Landing, seconds: number): void => {
  const { c } = brush;
  const fall = clamp(seconds / LANDING_SECONDS);
  const sway = Math.sin(fall * 9) * 34 * (1 - fall);
  const droop = 9 * clamp((seconds - 2) / 0.25);
  const angle = Math.sin(fall * 9 + 1) * 0.5 * (1 - fall);
  within(brush, { x: on.x + sway, y: on.y - 210 * (1 - fall), angle }, () => {
    paper(brush, 'rgba(140,150,170,.6)');
    c.moveTo(-15, -2 + droop);
    c.quadraticCurveTo(-9, -7, 0, -6);
    c.quadraticCurveTo(10, -7, 15, -2 + droop);
    c.lineTo(13, 5 + droop);
    c.quadraticCurveTo(7, 1, 0, 2);
    c.quadraticCurveTo(-7, 1, -14, 6 + droop);
    c.closePath();
    c.fill();
    c.stroke();
  });
};

const drawEffect = (brush: Brush, effect: Effect, seconds: number): void => {
  if (seconds <= 0) {
    return;
  }
  if (effect.kind === 'burst') {
    drawBurst(brush, effect, seconds);
  } else {
    drawLanding(brush, effect, seconds);
  }
};

export const drawEffects = (
  brush: Brush,
  effects: readonly Effect[],
  { foot, seconds }: { foot: Point; seconds: number }
): void => {
  within(brush, foot, () => {
    for (const effect of effects) {
      drawEffect(brush, effect, seconds - effect.at);
    }
  });
};
