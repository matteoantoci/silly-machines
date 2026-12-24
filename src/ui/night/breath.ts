export const BREATH_SECONDS = 3.8;

const sinceABreath = (later = 0): number => (performance.now() / 1000 + later) % BREATH_SECONDS;

export const breathNow = (): number => 0.5 - 0.5 * Math.cos((sinceABreath() / BREATH_SECONDS) * 2 * Math.PI);

export const secondsUntilABreath = (later = 0): number => BREATH_SECONDS - sinceABreath(later);
