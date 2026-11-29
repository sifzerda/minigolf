import { ringToPath } from "./mapGeometry.js";
import { RotatedRectangle } from "./RotatedRectangle.jsx";

export function MapBoundary({
  rings,
  project,
  style = {},
  scale,
}) {
  if (!Array.isArray(rings)) return null;

  const color = style.color ?? "#795548";

  return (
    <g
      fill="none"
      stroke={color}
      strokeWidth={Math.max(
        2,
        (style.thickness ?? 0.25) * scale
      )}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {rings.map((ring, index) => {
        const path = ringToPath(ring, project);

        if (!path) return null;

        return <path key={index} d={path} />;
      })}
    </g>
  );
}

export function MapWall({ wall, project, scale }) {
  return (
    <RotatedRectangle
      position={wall.position}
      size={
        wall.size ?? [
          wall.length ?? 1,
          wall.height ?? 0.8,
          wall.thickness ?? 0.2,
        ]
      }
      angle={wall.rotation?.[1] ?? 0}
      color={wall.color ?? "#795548"}
      project={project}
      scale={scale}
      stroke="#a78b70"
    />
  );
}
