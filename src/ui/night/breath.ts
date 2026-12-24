const BREATH_SECONDS = 3.8;

export const breathNow = (): number => 0.5 - 0.5 * Math.cos((performance.now() / 1000 / BREATH_SECONDS) * 2 * Math.PI);

export const breathDelay = (): string => `${-((performance.now() / 1000) % BREATH_SECONDS)}s`;
