import { isPoint2, isPoint3, getFloorPolygons } from "./mapGeometry.js";

export function getBounds(course) {
  const points = [];

  function addPoint(point) {
    if (isPoint2(point)) {
      points.push(point);
    }
  }

  function addPosition(position) {
    if (isPoint3(position)) {
      addPoint([position[0], position[2]]);
    }
  }

  function addRotatedRectangle(position, width, length, angle = 0) {
    if (
      !isPoint3(position) ||
      !Number.isFinite(width) ||
      !Number.isFinite(length)
    ) {
      return;
    }

    const [cx, , cz] = position;
    const c = Math.cos(angle);
    const s = Math.sin(angle);

    for (const x of [-width / 2, width / 2]) {
      for (const z of [-length / 2, length / 2]) {
        addPoint([
          cx + x * c + z * s,
          cz - x * s + z * c,
        ]);
      }
    }
  }

  for (const section of course.sections ?? []) {
    if (section.type === "floor") {
      for (const polygon of getFloorPolygons(section)) {
        for (const ring of polygon) {
          for (const point of ring) {
            addPoint(point);
          }
        }
      }
    } else {
      const size = section.size ?? [
        section.width ?? 1,
        section.height ?? 0.2,
        section.length ?? 1,
      ];

      addRotatedRectangle(
        section.position ?? [0, section.y ?? 0, 0],
        size[0],
        size[2],
        section.rotation?.[1] ?? 0
      );
    }
  }

  for (const ring of course.boundaryRings ?? []) {
    for (const point of ring) {
      addPoint(point);
    }
  }

  for (const surface of course.surfaces ?? []) {
    if (Array.isArray(surface.points)) {
      for (const point of surface.points) {
        addPoint(point);
      }
    } else if (surface.size) {
      addRotatedRectangle(
        surface.position,
        surface.size[0],
        surface.size[1]
      );
    }
  }

  for (const ramp of course.ramps ?? []) {
    if (ramp.size) {
      addRotatedRectangle(
        ramp.position,
        ramp.size[0],
        ramp.size[2],
        ramp.angle ?? 0
      );
    }
  }

  for (const wall of course.walls ?? []) {
    const size = wall.size ?? [
      wall.length ?? 1,
      wall.height ?? 0.8,
      wall.thickness ?? 0.2,
    ];

    addRotatedRectangle(
      wall.position,
      size[0],
      size[2],
      wall.rotation?.[1] ?? 0
    );
  }

  for (const obstacle of course.obstacles ?? []) {
    addPosition(obstacle.position);
    addPoint(obstacle.start);
    addPoint(obstacle.end);

    if (obstacle.size) {
      addRotatedRectangle(
        obstacle.position,
        obstacle.size[0],
        obstacle.size[2],
        obstacle.angle ??
        obstacle.rotation?.[1] ??
        0
      );
    }

    if (
      obstacle.type === "bumper" ||
      obstacle.type === "plateau"
    ) {
      const radius = obstacle.radius ?? 0.4;
      const p = obstacle.position;

      if (isPoint3(p)) {
        addPoint([p[0] - radius, p[2] - radius]);
        addPoint([p[0] + radius, p[2] + radius]);
      } else if (isPoint2(p)) {
        addPoint([p[0] - radius, p[1] - radius]);
        addPoint([p[0] + radius, p[1] + radius]);
      }
    }
  }

  addPosition(course.ballStart);
  addPosition(course.hole?.position);

  if (!points.length) {
    return {
      minX: -4,
      maxX: 4,
      minZ: -10,
      maxZ: 10,
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const [x, z] of points) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }

  return { minX, maxX, minZ, maxZ };
}
