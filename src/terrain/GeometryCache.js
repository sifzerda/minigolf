// src/terrain/GeometryCache.js

import * as THREE from "three";

const cache = new Map();
const MAX_BYTES = 32 * 1024 * 1024;

let totalBytes = 0;
let hits = 0, misses = 0, evictions = 0;

export function geometryKey(kind, ...inputs) {
  return `${kind}:${JSON.stringify(inputs)}`;
}

export function snapshotGeometry(geometry) {
  const attributes = {};
  let bytes = 0;

  for (const name of Object.keys(geometry.attributes)) {
    const attribute = geometry.getAttribute(name);

    const array = attribute.array.slice();

    attributes[name] = {
      array,
      itemSize: attribute.itemSize,
      normalized: attribute.normalized,
    };

    bytes += array.byteLength;
  }

  const indices = geometry.index?.array.slice() ?? null;

  bytes += indices?.byteLength ?? 0;

  return {
    attributes,
    indices,
    bytes,
  };
}

export function restoreGeometry(data) {
  const geometry = new THREE.BufferGeometry();

  for (const [name, attribute] of Object.entries(data.attributes)) {
    geometry.setAttribute(
      name,
      new THREE.BufferAttribute(
        attribute.array.slice(),
        attribute.itemSize,
        attribute.normalized
      )
    );
  }

  if (data.indices) {
    geometry.setIndex(
      new THREE.BufferAttribute(data.indices.slice(), 1)
    );
  }

  geometry.computeBoundingSphere();

  return geometry;
}

function evictUntilFits(bytes) {
  while (
    totalBytes + bytes > MAX_BYTES &&
    cache.size > 0
  ) {
    const oldestKey = cache.keys().next().value;
    const oldest = cache.get(oldestKey);

    totalBytes -= oldest.bytes;
    cache.delete(oldestKey);
    if (import.meta.env?.DEV) evictions++;
  }
}

export function getCachedGeometryData(key) {
  const hit = cache.get(key);
  if (import.meta.env?.DEV) { if (hit) hits++; else misses++; }
  if (hit) { cache.delete(key); cache.set(key, hit); }
  return hit;
}

export function cacheGeometryData(key, data) {
  if (data.bytes > MAX_BYTES) return;
  const old = cache.get(key);
  if (old) { totalBytes -= old.bytes; cache.delete(key); }
  evictUntilFits(data.bytes);
  cache.set(key, data);
  totalBytes += data.bytes;
}

export function cachedGeometry(key, create) {
  const hit = cache.get(key);
  if (import.meta.env?.DEV) { if (hit) hits++; else misses++; }

  if (hit) {
    // Refresh LRU order.
    cache.delete(key);
    cache.set(key, hit);

    return restoreGeometry(hit);
  }

  const geometry = create();

  // An empty polygon can legitimately produce no geometry.
  if (!geometry) {
    return null;
  }

  if (!(geometry instanceof THREE.BufferGeometry)) {
    throw new TypeError(
      `cachedGeometry("${key}") expected BufferGeometry`
    );
  }

  const position = geometry.getAttribute("position");

  if (
    !position ||
    position.count === 0 ||
    (geometry.index && geometry.index.count === 0)
  ) {
    geometry.dispose();
    return null;
  }

  const data = snapshotGeometry(geometry);

  if (data.bytes <= MAX_BYTES) {
    evictUntilFits(data.bytes);

    cache.set(key, data);
    totalBytes += data.bytes;
  }

  // The caller owns this BufferGeometry.
  return geometry;
}

export function clearGeometryCache() {
  cache.clear();
  totalBytes = 0;
  hits = misses = evictions = 0;
}

export function getGeometryCacheStats() {
  return {
    entries: cache.size,
    bytes: totalBytes,
    maxBytes: MAX_BYTES,
    hits, misses, evictions,
  };
}
