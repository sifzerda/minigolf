import * as THREE from "three";
import { clamp } from "./terrainMath.js";

export function createPathSamples(
  points,
  sampleCount
) {
  if (
    !Array.isArray(points) ||
    points.length < 2 ||
    points.some(
      (point) =>
        !Array.isArray(point) ||
        point.length < 2 ||
        !Number.isFinite(point[0]) ||
        !Number.isFinite(point[1])
    )
  ) {
    throw new Error(
      "Terrain path requires at least two valid [x,z] points"
    );
  }

  const curve = new THREE.CatmullRomCurve3(
    points.map(
      ([x, z]) => new THREE.Vector3(x, 0, z)
    ),
    false,
    "centripetal"
  );

  return curve.getPoints(sampleCount);
}

export function nearestPathSample(x, z, points) {
  let bestDistanceSquared = Infinity;
  let progress = 0;
  let signedDistance = 0;

  const count = points.length - 1;

  for (let i = 0; i < count; i++) {
    const a = points[i];
    const b = points[i + 1];

    const dx = b.x - a.x;
    const dz = b.z - a.z;

    const lengthSquared = dx * dx + dz * dz;

    if (lengthSquared < 1e-10) continue;

    const t = clamp(
      (
        (x - a.x) * dx +
        (z - a.z) * dz
      ) / lengthSquared,
      0,
      1
    );

    const px = a.x + t * dx;
    const pz = a.z + t * dz;

    const rx = x - px;
    const rz = z - pz;

    const distanceSquared = rx * rx + rz * rz;

    if (distanceSquared < bestDistanceSquared) {
      bestDistanceSquared = distanceSquared;
      progress = (i + t) / count;

      signedDistance =
        (dx * rz - dz * rx) /
        Math.sqrt(lengthSquared);
    }
  }

  return {
    distance: Math.sqrt(bestDistanceSquared),
    signedDistance,
    progress,
  };
}
