export const GROUND_Y = -0.6;
export const GROUND_SIZE = 150;
export const TREE_CLEARANCE = 2;

// Fixed world-space layout. Only trees that overlap a course are omitted.
export const TREE_POSITIONS = Object.freeze(Array.from({ length: 20 }, (_, i) => {
  const angle = i * Math.PI * 2 / 20;
  const radius = 26 + (i % 3) * 3;
  return Object.freeze([Math.cos(angle) * radius, GROUND_Y, Math.sin(angle) * radius]);
}));

export function getTreePositions(bounds) {
  if (!bounds) return TREE_POSITIONS;
  return TREE_POSITIONS.filter(([x, , z]) =>
    x < bounds.minX - TREE_CLEARANCE || x > bounds.maxX + TREE_CLEARANCE ||
    z < bounds.minZ - TREE_CLEARANCE || z > bounds.maxZ + TREE_CLEARANCE);
}

export function getEnvironmentBounds(content, terrain) {
  if (!terrain) return content;
  const halfX = Number.isFinite(terrain.width) ? terrain.width / 2 : 0;
  const halfZ = Number.isFinite(terrain.length) ? terrain.length / 2 : 0;
  return {
    minX: Math.min(content?.minX ?? 0, -halfX),
    maxX: Math.max(content?.maxX ?? 0, halfX),
    minZ: Math.min(content?.minZ ?? 0, -halfZ),
    maxZ: Math.max(content?.maxZ ?? 0, halfZ),
  };
}
