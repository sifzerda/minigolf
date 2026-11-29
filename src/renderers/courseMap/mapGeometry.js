import { isXZ as isPoint2 } from "../../utils/coordinates.js";
export { isPoint2 };

export const isPoint3 = (point) =>
  Array.isArray(point) &&
  point.length >= 3 &&
  Number.isFinite(point[0]) &&
  Number.isFinite(point[2]);

export function getFloorPolygons(section) {
  if (section.type !== "floor") return [];

  // MultiPolygon -> Polygon -> Ring -> [x, z]
  if (Array.isArray(section.polygons)) {
    return section.polygons.filter(
      (polygon) =>
        Array.isArray(polygon) &&
        polygon.some(
          (ring) =>
            Array.isArray(ring) &&
            ring.filter(isPoint2).length >= 3
        )
    );
  }

  // Legacy floor format.
  if (
    Array.isArray(section.points) &&
    section.points.filter(isPoint2).length >= 3
  ) {
    return [[section.points]];
  }

  return [];
}

export function ringToPath(ring, project) {
  const points = (ring ?? []).filter(isPoint2);

  if (points.length < 3) return "";

  return (
    points
      .map(([x, z], index) => {
        const [px, py] = project(x, z);

        return `${index === 0 ? "M" : "L"} ${px} ${py}`;
      })
      .join(" ") + " Z"
  );
}

export function polygonToPath(polygon, project) {
  return (polygon ?? [])
    .map((ring) => ringToPath(ring, project))
    .filter(Boolean)
    .join(" ");
}
