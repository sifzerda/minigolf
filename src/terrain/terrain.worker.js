import { buildTerrain } from "./TerrainMesh.js";
import { snapshotGeometry } from "./GeometryCache.js";

self.onmessage = ({ data: { terrain, sections } }) => {
  try {
    const { geometry } = buildTerrain(terrain, sections);
    let data;
    try { data = snapshotGeometry(geometry); } finally { geometry.dispose(); }
    const buffers = Object.values(data.attributes).map(a => a.array.buffer);
    if (data.indices) buffers.push(data.indices.buffer);
    self.postMessage({ data }, buffers);
  } catch (error) {
    self.postMessage({ error: String(error.message ?? error) });
  }
};
