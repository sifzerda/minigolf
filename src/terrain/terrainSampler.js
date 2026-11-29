import { prepareTerrainFeatures } from "./terrainFeatures.js";
import { getCourseHeight } from "./terrainHeight.js";

export function createTerrainHeightSampler(
  terrain,
  preparedFeatures = null,
  {
    precision = 6,
    maxEntries = 100000,
  } = {}
) {
  const features =
    preparedFeatures ??
    prepareTerrainFeatures(terrain);

  const cache = new Map();

  let hits = 0;
  let misses = 0;

  function heightAt(x, z) {
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(z)
    ) {
      throw new Error(
        `Invalid terrain coordinates: ${x}, ${z}`
      );
    }

    const key =
      `${x.toFixed(precision)},${z.toFixed(precision)}`;

    if (cache.has(key)) {
      hits++;
      return cache.get(key);
    }

    const height = getCourseHeight(
      x,
      z,
      terrain,
      features
    );

    if (!Number.isFinite(height)) {
      throw new Error(
        `Invalid terrain height at ${x}, ${z}`
      );
    }

    misses++;

    if (cache.size >= maxEntries) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
    }

    cache.set(key, height);

    return height;
  }

  function clear() {
    cache.clear();
    hits = 0;
    misses = 0;
  }

  function stats() {
    const total = hits + misses;

    return {
      entries: cache.size,
      hits,
      misses,
      hitRate:
        total > 0 ? hits / total : 0,
    };
  }

  return {
    heightAt,
    clear,
    stats,
  };
}
