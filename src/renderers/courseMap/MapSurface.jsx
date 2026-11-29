import { isPoint2, isPoint3, ringToPath } from "./mapGeometry.js";

const SURFACE_COLORS = {
  grass: "#328b50",
  sand: "#d8c18b",
  ice: "#8cdef0",
  concrete: "#999999",
  rock: "#777777",
  snow: "#e4edf0",
  water: "#1479a8",
};

function getSurfaceColor(surface) {
  const type = surface.surface ?? surface.type;

  return (
    surface.color ??
    SURFACE_COLORS[type] ??
    SURFACE_COLORS.grass
  );
}

export function MapSurface({ surface, project, scale }) {
  const color = getSurfaceColor(surface);
  const type = surface.surface ?? surface.type;

  const stroke =
    type === "water" ? "#7bd8f5" : "#ffffff";


  if (
    Array.isArray(surface.points) &&
    surface.points.filter(isPoint2).length >= 3
  ) {
    const rings = [
      surface.points,
      ...(surface.holes ?? []).map((hole) =>
        Array.isArray(hole) ? hole : hole.points
      ),
    ];

    const path = rings
      .map((ring) => ringToPath(ring, project))
      .filter(Boolean)
      .join(" ");

    return (
      <path
        d={path}
        fill={color}
        fillRule="evenodd"
        stroke={stroke}
        strokeWidth={type === "water" ? 1.8 : 1}
        strokeLinejoin="round"
        opacity={type === "water" ? 0.95 : 0.9}
      />
    );
  }


  if (
    !isPoint3(surface.position) ||
    !Array.isArray(surface.size)
  ) {
    return null;
  }

  const [x, , z] = surface.position;
  const [width, length] = surface.size;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(length)
  ) {
    return null;
  }

  const [cx, cy] = project(x, z);

  return (
    <rect
      x={cx - (width * scale) / 2}
      y={cy - (length * scale) / 2}
      width={width * scale}
      height={length * scale}
      fill={color}
      stroke={stroke}
      strokeWidth="1"
      opacity="0.9"
    />
  );
}
