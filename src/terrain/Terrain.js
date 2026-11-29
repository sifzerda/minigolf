// Stable public API for the terrain engine. Implementation lives in focused modules.
export { smoothstep } from "./terrainMath.js";
export { createTerrainSpline, sampleTerrainSpline } from "./terrainSpline.js";
export { createFairwaySampler, getFairwayInfluence } from "./terrainFairway.js";
export { prepareTerrainFeatures } from "./terrainFeatures.js";
export { getTerrainHeight, getCourseHeight } from "./terrainHeight.js";
export { createTerrainHeightSampler } from "./terrainSampler.js";
export { alignObjectToTerrain, alignPositionToCourse } from "./terrainPlacement.js";
export { createTerrain } from "./terrainInstance.js";
