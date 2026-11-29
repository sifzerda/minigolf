

export const EPSILON = 0.001;

export const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

export const positive = (value, fallback) =>
  Math.max(EPSILON, value ?? fallback);

export function smoothstep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}
