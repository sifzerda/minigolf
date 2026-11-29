import { EPSILON, clamp, smoothstep } from "./terrainMath.js";
import { createPathSamples, nearestPathSample } from "./terrainPath.js";

export function createFairwaySampler(fairway) {
  if (
    !fairway?.points ||
    fairway.points.length < 2
  ) {
    return null;
  }

  return {
    points: createPathSamples(
      fairway.points,
      Math.max(
        32,
        fairway.points.length * 24
      )
    ),
    width: fairway.width ?? 3,
    flatten: fairway.flatten ?? 0.8,
    shoulder: fairway.shoulder ?? 2,
  };
}

export function getFairwayInfluence(
  x,
  z,
  sampler
) {
  if (!sampler) return 0;

  const { distance } = nearestPathSample(
    x,
    z,
    sampler.points
  );

  const halfWidth = sampler.width / 2;

  if (distance <= halfWidth) return 1;

  const t = clamp(
    (distance - halfWidth) /
    Math.max(EPSILON, sampler.shoulder),
    0,
    1
  );

  return 1 - smoothstep(t);
}
