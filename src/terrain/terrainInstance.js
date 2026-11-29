import { prepareTerrainFeatures } from "./terrainFeatures.js";
import { createTerrainHeightSampler } from "./terrainSampler.js";
import { getTerrainSurface } from "./TerrainRegions.js";

export function createTerrain(terrain = {}) {
  const preparedFeatures =
    prepareTerrainFeatures(terrain);

  const sampler = createTerrainHeightSampler(
    terrain,
    preparedFeatures
  );

  return {
    config: terrain,
    preparedFeatures,

    heightAt: sampler.heightAt,


    worldHeightAt(x, z) {
      return (
        sampler.heightAt(x, z) +
        (terrain.baseHeight ?? 0)
      );
    },

    surfaceAt(x, z) {
      return getTerrainSurface(x, z, terrain);
    },

    align(position, offsetY = 0) {
      if (!Array.isArray(position)) {
        return [0, offsetY, 0];
      }

      const [x, , z] = position;

      return [
        x,
        sampler.heightAt(x, z) + offsetY,
        z,
      ];
    },

    clearCache: sampler.clear,
    stats: sampler.stats,
  };
}
