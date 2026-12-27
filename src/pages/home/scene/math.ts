/** Small numeric helpers shared by the whole scene. Free of three.js, so the pure modules can use them. */

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Smoothstep between two edges. The edges may be given in descending order to invert the curve. */
export const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Deterministic pseudo-random in [0, 1): the neighborhood must look the same on every visit. */
export const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 31.7) * 43758.5453;
  return value - Math.floor(value);
};

/** Remainder that is always positive, for positions on a ring. */
export const wrap = (value: number, length: number) => ((value % length) + length) % length;
