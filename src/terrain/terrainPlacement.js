import { getCourseHeight } from "./terrainHeight.js";

export function alignObjectToTerrain(
  object,
  terrain,
  preparedFeatures = null
) {
  if (
    !object?.terrainAlign ||
    !terrain ||
    !Array.isArray(object.position)
  ) {
    return object;
  }

  const [x, y = 0, z] = object.position;

  return {
    ...object,
    position: [
      x,
      getCourseHeight(x, z, terrain, preparedFeatures) + y,
      z,
    ],
  };
}

export function alignPositionToCourse(
  position,
  terrain,
  offsetY = 0,
  preparedFeatures = null
) {
  if (!Array.isArray(position)) {
    return [0, offsetY, 0];
  }

  const [x, , z] = position;

  return [
    x,
    getCourseHeight(x, z, terrain, preparedFeatures) +
    offsetY,
    z,
  ];
}
