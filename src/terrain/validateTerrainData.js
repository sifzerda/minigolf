// Validate transferable terrain data before mounting the physics scene.
export function validateTerrainData(data) {
  const position = data?.attributes?.position;
  if (!(position?.array instanceof Float32Array) || position.itemSize !== 3 ||
      position.array.length < 9 || position.array.length % 3 !== 0) {
    throw new Error('Invalid terrain positions');
  }
  const count = position.array.length / 3;
  let bytes = 0;
  for (const attribute of Object.values(data.attributes)) {
    if (!ArrayBuffer.isView(attribute?.array) || attribute.array instanceof DataView ||
        !Number.isInteger(attribute.itemSize) || attribute.itemSize < 1 ||
        attribute.array.length !== count * attribute.itemSize) throw new Error('Invalid terrain attribute');
    for (const value of attribute.array) if (!Number.isFinite(value)) throw new Error('Non-finite terrain attribute');
    bytes += attribute.array.byteLength;
  }
  if (data.indices != null) {
    if (!(data.indices instanceof Uint16Array || data.indices instanceof Uint32Array || data.indices instanceof Uint8Array) ||
        !data.indices.length || data.indices.length % 3 !== 0) throw new Error('Invalid terrain indices');
    for (const index of data.indices) if (index >= count) throw new Error('Terrain index out of range');
    bytes += data.indices.byteLength;
  } else if (count % 3 !== 0) throw new Error('Invalid non-indexed terrain');
  if (data.bytes !== bytes) throw new Error('Invalid terrain byte count');
  return data;
}
