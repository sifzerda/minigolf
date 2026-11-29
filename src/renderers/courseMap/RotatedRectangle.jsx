import { isPoint3 } from "./mapGeometry.js";

export function RotatedRectangle({
  position,
  size,
  angle = 0,
  color,
  project,
  scale,
  stroke = "#ffffff",
}) {
  if (
    !isPoint3(position) ||
    !Array.isArray(size) ||
    !Number.isFinite(size[0]) ||
    !Number.isFinite(size[2])
  ) {
    return null;
  }

  const [cx, cy] = project(position[0], position[2]);

  const width = size[0] * scale;
  const length = size[2] * scale;

  return (
    <rect
      x={-width / 2}
      y={-length / 2}
      width={width}
      height={length}
      fill={color}
      stroke={stroke}
      strokeWidth="1.5"
      transform={`translate(${cx} ${cy}) rotate(${-(angle * 180) / Math.PI
        })`}
    />
  );
}
