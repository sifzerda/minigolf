export const WIDTH = 320;
export const HEIGHT = 440;
const PADDING = 30;

export function createMapProjection(bounds) {
  const boundsWidth = Math.max(
    0.001,
    bounds.maxX - bounds.minX
  );

  const boundsHeight = Math.max(
    0.001,
    bounds.maxZ - bounds.minZ
  );

  const scale = Math.min(
    (WIDTH - PADDING * 2) / boundsWidth,
    (HEIGHT - PADDING * 2) / boundsHeight
  );

  const centerX =
    (bounds.minX + bounds.maxX) / 2;

  const centerZ =
    (bounds.minZ + bounds.maxZ) / 2;

  function project(x, z) {
    return [
      WIDTH / 2 + (x - centerX) * scale,
      HEIGHT / 2 + (z - centerZ) * scale,
    ];
  }
  return { scale, project };
}
