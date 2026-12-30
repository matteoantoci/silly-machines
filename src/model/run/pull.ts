import { POLE, PULL_SECONDS } from '../parts';
import { STEPS_PER_SECOND, UNIT, type Machine, type Thing } from './machine';

const PULL = {
  reach: 190,
  opening: 40,
  spread: 0.6,
  fastest: 360,
  eagerness: 8,
  strength: 3000,
  weakening: 0.6,
} as const;

const pullTo = (magnet: Thing, { body, plan }: Thing): void => {
  if (!plan.isMetal) {
    return;
  }
  const foot = magnet.body.translation();
  const centre = body.worldCom();
  const dx = foot.x * UNIT + POLE.x - centre.x * UNIT;
  const dy = foot.y * UNIT + POLE.y - centre.y * UNIT;
  const distance = Math.hypot(dx, dy);
  if (dx < 0 || distance > PULL.reach || Math.abs(dy) > PULL.opening + PULL.spread * dx) {
    return;
  }
  const speed = Math.min(PULL.fastest, distance * PULL.eagerness) / Math.max(distance, 1);
  const { x, y } = body.linvel();
  const missing = { x: (dx * speed) / UNIT - x, y: (dy * speed) / UNIT - y };
  const most = (PULL.strength * (1 - (PULL.weakening * distance) / PULL.reach)) / UNIT / STEPS_PER_SECOND;
  const share = Math.min(1, most / Math.max(Math.hypot(missing.x, missing.y), 1e-6)) * body.mass();
  body.applyImpulse({ x: missing.x * share, y: missing.y * share }, true);
};

export const pull = (magnet: Thing | undefined, { movers }: Machine, seconds: number): void => {
  if (!magnet || seconds > PULL_SECONDS) {
    return;
  }
  for (const thing of movers) {
    pullTo(magnet, thing);
  }
};
