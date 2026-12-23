const LIMITER = { threshold: -0.5, knee: 0, ratio: 20, attack: 0, release: 0.1 } as const;
const UNDO_MAKEUP_DB = 0.6 * LIMITER.threshold * (1 - 1 / LIMITER.ratio);

const outputs = new WeakMap<AudioContext, AudioNode>();

const createOutput = (context: AudioContext): AudioNode => {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = LIMITER.threshold;
  limiter.knee.value = LIMITER.knee;
  limiter.ratio.value = LIMITER.ratio;
  limiter.attack.value = LIMITER.attack;
  limiter.release.value = LIMITER.release;
  const makeup = context.createGain();
  makeup.gain.value = 10 ** (UNDO_MAKEUP_DB / 20);
  limiter.connect(makeup).connect(context.destination);
  return limiter;
};

export const outputOf = (context: AudioContext): AudioNode => {
  const output = outputs.get(context) ?? createOutput(context);
  outputs.set(context, output);
  return output;
};
