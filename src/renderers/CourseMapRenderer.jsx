import { useId, useMemo } from "react";
import { isPoint3 } from "./courseMap/mapGeometry.js";
import { getBounds } from "./courseMap/mapBounds.js";
import { WIDTH, HEIGHT, createMapProjection } from "./courseMap/mapProjection.js";
import { MapFloor } from "./courseMap/MapFloor.jsx";
import { MapSurface } from "./courseMap/MapSurface.jsx";
import { MapRamp } from "./courseMap/MapRamp.jsx";
import { MapObstacle } from "./courseMap/MapObstacle.jsx";
import { MapBoundary, MapWall } from "./courseMap/MapWalls.jsx";

export default function CourseMapRenderer({ course }) {
  const gradientId = useId().replace(/:/g, "");

  const { scale, project } = useMemo(
    () => createMapProjection(getBounds(course ?? {})),
    [course]
  );

  if (!course) return null;

  const ballPosition = isPoint3(course.ballStart)
    ? course.ballStart
    : [0, 0, 0];

  const holePosition = isPoint3(
    course.hole?.position
  )
    ? course.hole.position
    : [0, 0, 0];

  const [ballX, ballY] = project(
    ballPosition[0],
    ballPosition[2]
  );

  const [holeX, holeY] = project(
    holePosition[0],
    holePosition[2]
  );

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block h-auto max-h-[500px] w-full rounded-xl"
      role="img"
      aria-label={`Map of ${course.name}`}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0%"
          y1="100%"
          x2="0%"
          y2="0%"
        >
          <stop
            offset="0%"
            stopColor="#ffffff"
            stopOpacity="0.02"
          />
          <stop
            offset="100%"
            stopColor="#ffffff"
            stopOpacity="0.38"
          />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect
        width={WIDTH}
        height={HEIGHT}
        fill="#152023"
        rx="14"
      />

      {/* Playable floor */}
      {(course.sections ?? [])
        .filter(
          (section) => section.type === "floor"
        )
        .map((section, index) => (
          <MapFloor
            key={section.id ?? index}
            section={section}
            project={project}
          />
        ))}

      {/* Surface regions */}
      {(course.surfaces ?? []).map(
        (surface, index) => (
          <MapSurface
            key={surface.id ?? index}
            surface={surface}
            project={project}
            scale={scale}
          />
        )
      )}

      {/* Ramps */}
      {(course.ramps ?? []).map(
        (ramp, index) => (
          <MapRamp
            key={ramp.id ?? index}
            ramp={ramp}
            project={project}
            scale={scale}
            gradientId={gradientId}
          />
        )
      )}

      {/* Obstacles */}
      {(course.obstacles ?? []).map(
        (obstacle, index) => (
          <MapObstacle
            key={obstacle.id ?? index}
            obstacle={obstacle}
            project={project}
            scale={scale}
          />
        )
      )}

      {/* Perimeter boundary walls */}
      <MapBoundary
        rings={course.boundaryRings}
        project={project}
        style={course.wallStyle ?? {}}
        scale={scale}
      />

      {/* Individual course walls */}
      {(course.walls ?? []).map(
        (wall, index) => (
          <MapWall
            key={wall.id ?? index}
            wall={wall}
            project={project}
            scale={scale}
          />
        )
      )}

      {/* Golf hole */}
      {course.hole && (
        <circle
          cx={holeX}
          cy={holeY}
          r={Math.max(
            4,
            (course.hole.radius ?? 0.4) * scale
          )}
          fill="#111111"
          stroke="#eeeeee"
          strokeWidth="2"
        />
      )}

      {/* Starting ball */}
      {isPoint3(course.ballStart) && (
        <circle
          cx={ballX}
          cy={ballY}
          r="5"
          fill="#ffffff"
          stroke="#222222"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}
