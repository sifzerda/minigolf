import { isPoint2, isPoint3 } from "./mapGeometry.js";
import { RotatedRectangle } from "./RotatedRectangle.jsx";

export function MapObstacle({
  obstacle,
  project,
  scale,
}) {
  const {
    type,
    position,
    start,
    end,
    size,
    radius,
    distance = 0,
    axis = "x",
    color = "#ffcc33",
  } = obstacle;

  if (type === "cliff" || type === "ledge") {
    if (!isPoint2(start) || !isPoint2(end)) {
      return null;
    }

    const [x1, y1] = project(start[0], start[1]);
    const [x2, y2] = project(end[0], end[1]);

    return (
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={
          type === "cliff"
            ? 5
            : Math.max(
              2,
              (obstacle.width ?? 2) * scale
            )
        }
        strokeDasharray={
          type === "cliff" ? "8 4" : undefined
        }
        strokeLinecap="round"
        opacity="0.85"
      />
    );
  }

  if (type === "plateau") {
    const p = isPoint3(position)
      ? [position[0], position[2]]
      : position;

    if (!isPoint2(p)) return null;

    const [cx, cy] = project(p[0], p[1]);

    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={(radius ?? 2) * scale}
          fill={
            color === "#ffcc33"
              ? "#725a45"
              : color
          }
          stroke="#ffffff"
          strokeWidth="2"
          opacity="0.85"
        />

        <circle
          cx={cx}
          cy={cy}
          r={Math.max(
            1,
            ((radius ?? 2) -
              (obstacle.edgeWidth ?? 0.5)) * scale
          )}
          fill="none"
          stroke="#ffffff"
          strokeDasharray="4 4"
          opacity="0.5"
        />
      </g>
    );
  }

  if (!isPoint3(position)) return null;

  const [cx, cy] = project(
    position[0],
    position[2]
  );

  if (type === "bridge") {
    if (
      !Array.isArray(size) ||
      !Number.isFinite(size[0]) ||
      !Number.isFinite(size[2])
    ) {
      return null;
    }

    const width = size[0] * scale;
    const length = size[2] * scale;

    const plankCount = Math.max(
      1,
      Math.floor(size[2] / 0.35)
    );

    const angle =
      obstacle.angle ??
      obstacle.rotation?.[1] ??
      0;

    return (
      <g
        transform={`translate(${cx} ${cy}) rotate(${-(angle * 180) / Math.PI
          })`}
      >
        {/* Bridge deck */}
        <rect
          x={-width / 2}
          y={-length / 2}
          width={width}
          height={length}
          rx="1"
          fill={obstacle.color ?? "#a87945"}
          stroke="#654526"
          strokeWidth="1.2"
        />

        {/* Wooden planks */}
        {Array.from({ length: plankCount }, (_, index) => {
          const y =
            -length / 2 +
            ((index + 1) * length) / (plankCount + 1);

          return (
            <line
              key={index}
              x1={-width / 2}
              y1={y}
              x2={width / 2}
              y2={y}
              stroke="#654526"
              strokeWidth="0.8"
              opacity="0.65"
            />
          );
        })}

        {/* Side edges */}
        <line
          x1={-width / 2}
          y1={-length / 2}
          x2={-width / 2}
          y2={length / 2}
          stroke="#d5a76e"
          strokeWidth="1"
        />

        <line
          x1={width / 2}
          y1={-length / 2}
          x2={width / 2}
          y2={length / 2}
          stroke="#d5a76e"
          strokeWidth="1"
        />
      </g>
    );
  }

  if (type === "bumper") {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={(radius ?? 0.4) * scale}
        fill={color}
        stroke="#ffffff"
        strokeWidth="1.5"
      />
    );
  }

  if (
    type === "block" ||
    type === "movingBarrier" ||
    type === "movingPlatform"
  ) {
    const isMoving =
      type === "movingBarrier" ||
      type === "movingPlatform";

    const travel = Math.max(0, distance) * scale;

    return (
      <g>
        {isMoving && travel > 0 && (
          <line
            x1={
              cx - (axis === "x" ? travel : 0)
            }
            y1={
              cy - (axis === "z" ? travel : 0)
            }
            x2={
              cx + (axis === "x" ? travel : 0)
            }
            y2={
              cy + (axis === "z" ? travel : 0)
            }
            stroke={color}
            strokeWidth="2"
            strokeDasharray="5 5"
            opacity="0.65"
          />
        )}

        <RotatedRectangle
          position={position}
          size={size}
          angle={
            obstacle.angle ??
            obstacle.rotation?.[1] ??
            0
          }
          color={color}
          project={project}
          scale={scale}
        />

        {isMoving && axis === "y" && (
          <circle
            cx={cx}
            cy={cy}
            r="4"
            fill="#ffffff"
          />
        )}
      </g>
    );
  }

  if (type === "turnstile") {
    const length =
      (obstacle.bladeLength ?? 5) * scale;

    const thickness =
      (obstacle.bladeWidth ?? 0.35) * scale;

    const angle =
      obstacle.angle ??
      obstacle.rotation?.[1] ??
      0;

    return (
      <g
        transform={`translate(${cx} ${cy}) rotate(${-(angle * 180) / Math.PI
          })`}
      >
        <rect
          x={-length / 2}
          y={-thickness / 2}
          width={length}
          height={thickness}
          fill={color}
          stroke="#ffffff"
          strokeWidth="1"
        />

        <rect
          x={-thickness / 2}
          y={-length / 2}
          width={thickness}
          height={length}
          fill={color}
          stroke="#ffffff"
          strokeWidth="1"
        />

        <circle
          r="5"
          fill="#333333"
          stroke="#ffffff"
        />
      </g>
    );
  }

  return null;
}
