import { FAN_HEAD } from '../parts';
import { STEPS_PER_SECOND, UNIT, type Machine, type Thing } from './machine';

const WIND = { reach: 170, push: 1250, halfWidth: 36, seconds: 2.4, growth: 4 } as const;

const pushFrom = (fan: Thing, thing: Thing, strength: number): void => {
  const { sail } = thing.plan.material;
  if (!sail) {
    return;
  }
  const foot = fan.body.translation();
  const angle = fan.body.rotation();
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const centre = thing.body.worldCom();
  const dx = centre.x * UNIT - (foot.x * UNIT + FAN_HEAD * sin);
  const dy = centre.y * UNIT - sail.lift - (foot.y * UNIT - FAN_HEAD * cos);
  const ahead = dx * cos + dy * sin;
  const aside = Math.abs(dy * cos - dx * sin);
  if (ahead < 0 || ahead > WIND.reach || aside > WIND.halfWidth) {
    return;
  }
  const push = (WIND.push / UNIT) * strength * (1 - ahead / WIND.reach) * thing.body.mass() * sail.push;
  thing.body.applyImpulse({ x: (push * cos) / STEPS_PER_SECOND, y: (push * sin) / STEPS_PER_SECOND }, true);
};

export const blow = (fan: Thing | undefined, { movers }: Machine, seconds: number): void => {
  if (!fan || seconds > WIND.seconds) {
    return;
  }
  const strength = Math.min(1, seconds * WIND.growth);
  for (const thing of movers) {
    pushFrom(fan, thing, strength);
  }
};
