import { isPoint3 } from "./mapGeometry.js";

export function MapRamp({
  ramp,
  project,
  scale,
  gradientId,
}) {
  if (
    !isPoint3(ramp.position) ||
    !Array.isArray(ramp.size)
  ) {
    return null;
  }

  const [x, , z] = ramp.position;
  const [width, height, length] = ramp.size;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(length)
  ) {
    return null;
  }

  const [cx, cy] = project(x, z);

  const w = width * scale;
  const l = length * scale;

  const angle = ramp.angle ?? 0;
  const rotation = (angle * 180) / Math.PI;

  return (
    <g
      transform={`translate(${cx} ${cy}) rotate(${-rotation})`}
    >
      <rect
        x={-w / 2}
        y={-l / 2}
        width={w}
        height={l}
        fill={ramp.color ?? "#b8a58a"}
        stroke="#f1e0b6"
        strokeWidth="1.5"
      />

      <rect
        x={-w / 2}
        y={-l / 2}
        width={w}
        height={l}
        fill={`url(#${gradientId})`}
      />

      <line
        x1={-w / 2}
        y1={-l / 2}
        x2={w / 2}
        y2={-l / 2}
        stroke="#fff0c9"
        strokeWidth="2.5"
      />

      <line
        x1={-w / 2}
        y1={l / 2}
        x2={w / 2}
        y2={l / 2}
        stroke="#ffffff"
        strokeWidth="1"
        opacity="0.4"
      />

      {height > 0 && (
        <path
          d={`M 0 ${l * 0.28} L 0 ${-l * 0.28}
              M -4 ${-l * 0.17} L 0 ${-l * 0.28}
              L 4 ${-l * 0.17}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
      )}
    </g>
  );
}
