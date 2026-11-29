import { buildTerrain } from "./TerrainMesh.js";
import { cacheGeometryData, geometryKey, getCachedGeometryData, snapshotGeometry } from "./GeometryCache.js";
import { requestWorker } from "./workerRequest.js";

const pending = new Map();
export function prepareCourseTerrain(course) {
  const terrain = course.terrain;
  if (!terrain) return Promise.resolve(null);
  const sections = course.sections ?? [];
  const key = geometryKey("terrain", terrain, sections);
  const cached = getCachedGeometryData(key);
  if (cached) return Promise.resolve(cached);
  if (!pending.has(key)) {
    const promise = requestWorker(
      () => new Worker(new URL("./terrain.worker.js", import.meta.url), { type: "module" }),
      { terrain, sections }
    ).catch(error => {
      console.warn("Terrain worker unavailable; generating on main thread", error);
      const { geometry } = buildTerrain(terrain, sections);
      try { return snapshotGeometry(geometry); } finally { geometry.dispose(); }
    }).then(data => {
      cacheGeometryData(key, data);
      return data;
    }).finally(() => pending.delete(key));
    pending.set(key, promise);
  }
  return pending.get(key);
}
