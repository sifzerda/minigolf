import { EPSILON, clamp, positive, smoothstep } from "./terrainMath.js";
import { nearestPathSample } from "./terrainPath.js";
import { createTerrainSpline, sampleTerrainSpline } from "./terrainSpline.js";
import { createFairwaySampler, getFairwayInfluence } from "./terrainFairway.js";

function radialInfluence(
  x,
  z,
  feature,
  {
    defaultRadius = 3,
    useEllipse = false,
  } = {}
) {
  const [cx, cz] = feature.position;

  const radius = positive(
    feature.radius,
    defaultRadius
  );

  const radiusX = useEllipse
    ? positive(feature.radiusX, radius)
    : radius;

  const radiusZ = useEllipse
    ? positive(feature.radiusZ, radius)
    : radius;

  const distance = Math.hypot(
    (x - cx) / radiusX,
    (z - cz) / radiusZ
  );

  if (distance >= 1) return 0;

  const falloff = Math.max(
    0.1,
    feature.falloff ?? 1
  );

  return Math.pow(
    1 - smoothstep(distance),
    falloff
  );
}

function radialDeformation(
  x,
  z,
  feature,
  amplitude,
  options
) {
  return (
    amplitude *
    radialInfluence(x, z, feature, options)
  );
}

function distanceToSegment(
  x,
  z,
  ax,
  az,
  bx,
  bz
) {
  const dx = bx - ax;
  const dz = bz - az;

  const lengthSquared = dx * dx + dz * dz;

  if (lengthSquared < 1e-10) {
    return Math.hypot(x - ax, z - az);
  }

  const t = clamp(
    (
      (x - ax) * dx +
      (z - az) * dz
    ) / lengthSquared,
    0,
    1
  );

  return Math.hypot(
    x - ax - t * dx,
    z - az - t * dz
  );
}

const FEATURE_GENERATORS = {

  fairway(x, z, feature, sampler) {
    return getFairwayInfluence(
      x,
      z,
      sampler
    );
  },

  hill(x, z, feature) {
    return radialDeformation(
      x,
      z,
      feature,
      feature.height ?? 1
    );
  },

  mound(x, z, feature) {
    return radialDeformation(
      x,
      z,
      feature,
      feature.height ?? 1
    );
  },

  valley(x, z, feature) {
    return radialDeformation(
      x,
      z,
      feature,
      -(feature.depth ?? 1)
    );
  },

  bowl(x, z, feature) {
    return radialDeformation(
      x,
      z,
      feature,
      -(feature.depth ?? 1)
    );
  },

  deformation(x, z, feature) {
    return radialDeformation(
      x,
      z,
      feature,
      feature.height ?? 0,
      { useEllipse: true }
    );
  },

  ridge(x, z, feature) {
    const [ax, az] = feature.start;
    const [bx, bz] = feature.end;

    const distance = distanceToSegment(
      x, z, ax, az, bx, bz
    );

    return (
      (feature.height ?? 1) *
      (
        1 -
        smoothstep(
          distance / positive(feature.width, 2)
        )
      )
    );
  },

  ledge(x, z, feature) {
    const [ax, az] = feature.start;
    const [bx, bz] = feature.end;

    const distance = distanceToSegment(
      x, z, ax, az, bx, bz
    );

    const halfWidth =
      positive(feature.width, 2) / 2;

    const edgeWidth =
      positive(feature.edgeWidth, 0.5);

    return (
      (feature.height ?? 1.5) *
      (
        1 -
        smoothstep(
          (distance - halfWidth) / edgeWidth
        )
      )
    );
  },

  slope(x, z, feature) {
    const [dx, dz] =
      feature.direction ?? [1, 0];

    return (
      (x * dx + z * dz) *
      (feature.gradient ?? 0.1)
    );
  },

  plateau(x, z, feature) {
    const [cx, cz] = feature.position;

    const distance = Math.hypot(
      x - cx,
      z - cz
    );

    return (
      (feature.height ?? 2) *
      (
        1 -
        smoothstep(
          (
            distance -
            positive(feature.radius, 5)
          ) /
          positive(feature.edgeWidth, 2)
        )
      )
    );
  },

  cliff(x, z, feature) {
    const [ax, az] = feature.start;
    const [bx, bz] = feature.end;

    const dx = bx - ax;
    const dz = bz - az;

    const length = Math.hypot(dx, dz);

    if (length < EPSILON) return 0;

    const distance =
      (x - ax) * (-dz / length) +
      (z - az) * (dx / length);

    const sharpness = positive(
      feature.sharpness,
      0.5
    );

    return (
      (feature.height ?? 3) *
      smoothstep(
        (distance + sharpness) /
        (2 * sharpness)
      )
    );
  },

  splinePath(x, z, feature, spline) {
    const sample = sampleTerrainSpline(
      x, z, spline
    );

    return sample.height * sample.influence;
  },

  splineRidge(x, z, feature, spline) {
    const sample = sampleTerrainSpline(
      x, z, spline
    );

    return (
      sample.height *
      (
        1 -
        smoothstep(
          sample.distance /
          positive(feature.width, 3)
        )
      )
    );
  },

  splineValley(x, z, feature, spline) {
    return (
      -(feature.depth ?? 2) *
      sampleTerrainSpline(
        x, z, spline
      ).influence
    );
  },

  bankedPath(x, z, feature, spline) {
    const sample = nearestPathSample(
      x,
      z,
      spline.samples
    );

    const halfWidth =
      positive(feature.width, 4) / 2;

    const edgeWidth =
      positive(feature.edgeWidth, 1);

    if (
      sample.distance >
      halfWidth + edgeWidth
    ) {
      return 0;
    }

    const influence =
      1 -
      smoothstep(
        (sample.distance - halfWidth) /
        edgeWidth
      );

    return (
      sample.signedDistance *
      (feature.gradient ?? 0.15) *
      influence
    );
  },
};

const SPLINE_TYPES = new Set([
  "splinePath",
  "splineRidge",
  "splineValley",
  "bankedPath",
]);

export function prepareTerrainFeatures(terrain) {
  return (terrain?.features ?? []).map(
    (feature) => ({
      feature,

      generator:
        FEATURE_GENERATORS[feature.type],

      spline:
        feature.type === "fairway"
          ? createFairwaySampler(feature)
          : SPLINE_TYPES.has(feature.type)
            ? createTerrainSpline(feature)
            : null,
    })
  );
}
