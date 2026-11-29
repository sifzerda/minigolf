import { clamp } from "./terrainMath.js";
import { prepareTerrainFeatures } from "./terrainFeatures.js";

function blendTerrainHeight(
  currentHeight,
  contribution,
  feature,
  baseHeight
) {
  const mode = feature.blend ?? "add";

  const strength = clamp(
    feature.strength ?? 1,
    0,
    1
  );

  switch (mode) {
    case "max": {
      const target = baseHeight + contribution;

      return currentHeight +
        (
          Math.max(currentHeight, target) -
          currentHeight
        ) * strength;
    }

    case "min": {
      const target = baseHeight + contribution;

      return currentHeight +
        (
          Math.min(currentHeight, target) -
          currentHeight
        ) * strength;
    }

    case "replace": {
      const target =
        feature.targetHeight ?? baseHeight;

      const influence = clamp(
        Math.abs(contribution),
        0,
        1
      );

      return currentHeight +
        (target - currentHeight) *
        influence *
        strength;
    }

    default:
      return (
        currentHeight +
        contribution * strength
      );
  }
}

export function getTerrainHeight(
  x,
  z,
  terrain,
  preparedFeatures = null
) {
  const baseHeight =
    terrain?.baseHeight ?? 0;

  let height = baseHeight;

  const features =
    preparedFeatures ??
    prepareTerrainFeatures(terrain);

  for (const entry of features) {
    if (!entry.generator) continue;

    const contribution = entry.generator(
      x,
      z,
      entry.feature,
      entry.spline
    );

    height = blendTerrainHeight(
      height,
      contribution,
      entry.feature,
      baseHeight
    );
  }

  return height;
}

export function getCourseHeight(
  x,
  z,
  terrain,
  preparedFeatures = null
) {
  if (!terrain) return 0;

  return (
    getTerrainHeight(
      x,
      z,
      terrain,
      preparedFeatures
    ) -
    (terrain.baseHeight ?? 0)
  );
}
