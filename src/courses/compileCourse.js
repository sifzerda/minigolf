import { BALL_RADIUS } from "../ecs/constants/physics";
import { getCourseHeight, alignPositionToCourse, alignObjectToTerrain, prepareTerrainFeatures } from "../terrain/Terrain";

// Course definitions are immutable for the lifetime of the application.
const cache = new WeakMap();

export function compileCourse(course) {
  const cached = cache.get(course);
  if (cached) return cached;

  const preparedFeatures = prepareTerrainFeatures(course.terrain);
  const [x, , z] = course.ballStart;
  const runtime = {
    terrain: course.terrain ?? null,
    ball: {
      id: `${course.id}-ball`, ball: true,
      position: [x, getCourseHeight(x, z, course.terrain, preparedFeatures) + BALL_RADIUS + 0.05, z],
      radius: BALL_RADIUS,
    },
    hole: {
      id: `${course.id}-hole`, hole: true,
      position: alignPositionToCourse(course.hole.position, course.terrain, 0, preparedFeatures),
      radius: course.hole.radius,
    },
    surfaces: (course.surfaces ?? []).map((surface, index) => ({
      ...surface, surface: surface.surface ?? surface.type ?? "grass",
      id: `${course.id}-surface-${surface.id ?? index}`,
    })),
    ramps: (course.ramps ?? []).map((ramp, index) => ({
      ...ramp, ramp: true, id: `${course.id}-ramp-${index}`,
    })),
    obstacles: (course.obstacles ?? []).map((obstacle, index) => ({
      ...alignObjectToTerrain(obstacle, course.terrain, preparedFeatures), obstacle: true,
      id: `${course.id}-obstacle-${index}`,
      respawnPosition: obstacle.respawnPosition ?? [...course.ballStart],
    })),
  };
  cache.set(course, runtime);
  return runtime;
}
