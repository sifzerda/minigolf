import { positive, smoothstep } from "./terrainMath.js";
import { createPathSamples, nearestPathSample } from "./terrainPath.js";

export function createTerrainSpline(feature) {
  const points = feature.points;

  const samples = createPathSamples(
    points,
    Math.max(
      32,
      Math.floor(
        feature.samples ?? points.length * 32
      )
    )
  );

  return {
    samples,
    width: positive(feature.width, 3),
    edgeWidth: positive(feature.edgeWidth, 1),
    height: feature.height ?? 2,
    startHeight: feature.startHeight,
    endHeight: feature.endHeight,
  };
}

export function sampleTerrainSpline(x, z, spline) {
  const sample = nearestPathSample(
    x,
    z,
    spline.samples
  );

  const influence =
    1 -
    smoothstep(
      (sample.distance - spline.width / 2) /
      spline.edgeWidth
    );

  const startHeight =
    spline.startHeight ?? spline.height;

  const endHeight =
    spline.endHeight ?? spline.height;

  return {
    ...sample,
    influence,
    height:
      startHeight +
      (endHeight - startHeight) *
      sample.progress,
  };
}
