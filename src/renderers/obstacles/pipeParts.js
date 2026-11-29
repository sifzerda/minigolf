export function createPipeParts(radius, thickness, length, segments) {
  const centerRadius = (radius + (radius + thickness)) / 2;
  const width = 2 * centerRadius * Math.tan(Math.PI / segments) + 0.01;
  return Array.from({ length: segments }, (_, index) => {
    const angle = index / segments * Math.PI * 2;
    return {
      position: [Math.cos(angle) * centerRadius, Math.sin(angle) * centerRadius, 0],
      rotation: [0, 0, angle + Math.PI / 2],
      size: [width, thickness, length],
    };
  });
}
