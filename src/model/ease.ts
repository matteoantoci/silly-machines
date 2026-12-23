export const smoothstep = (share: number): number => {
  const u = Math.min(1, Math.max(0, share));
  return u * u * (3 - 2 * u);
};

export const ease = (t: number, from: number, until: number): number => smoothstep((t - from) / (until - from));

type Key = readonly [at: number, value: number];

export const along = (t: number, keys: readonly [Key, ...Key[]]): number =>
  keys.reduce((value, [at, next], i) => {
    const [from, before] = keys[i - 1] ?? [at, next];
    return i === 0 ? next : value + (next - before) * ease(t, from, at);
  }, 0);
