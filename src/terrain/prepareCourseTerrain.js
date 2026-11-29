import { validateTerrainData } from "./validateTerrainData.js";
import { recordDiagnostic } from "../dev/diagnostics.js";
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
  if (cached) {
    if (import.meta.env.DEV) recordDiagnostic("terrain", { course: course.id, source: "cache", bytes: cached.bytes });
    return Promise.resolve(cached);
  }
  if (!pending.has(key)) {
    const start = import.meta.env.DEV ? performance.now() : 0;
    let source = "worker";
    const promise = requestWorker(
      () => new Worker(new URL("./terrain.worker.js", import.meta.url), { type: "module" }),
      { terrain, sections }
    ).then(validateTerrainData).catch(error => {
      source = "fallback";
      console.warn("Terrain worker unavailable; generating on main thread", error);
      const { geometry } = buildTerrain(terrain, sections);
      try { return validateTerrainData(snapshotGeometry(geometry)); } finally { geometry.dispose(); }
    }).then(data => {
      cacheGeometryData(key, data);
      if (import.meta.env.DEV) recordDiagnostic("terrain", { course: course.id, source, ms: performance.now() - start, bytes: data.bytes });
      return data;
    }).finally(() => pending.delete(key));
    pending.set(key, promise);
  }
  return pending.get(key);
}
