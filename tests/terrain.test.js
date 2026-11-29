import test from 'node:test';
import assert from 'node:assert/strict';
import { smoothstep } from '../src/terrain/terrainMath.js';

// The full terrain engine requires the application's existing Three.js dependency.
let api;
try {
  api = await import('../src/terrain/Terrain.js');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND' || !error.message.includes("'three'")) throw error;
}
const options = { skip: !api && 'Install application dependencies (npm ci) to run terrain integration tests' };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('smoothstep clamps and interpolates', () => {
  assert.deepEqual([-1, 0, 0.5, 1, 2].map(smoothstep), [0, 0, 0.5, 1, 1]);
});
test('terrain world and relative heights, blending and prepared features', options, () => {
  const terrain = { baseHeight: -0.2, features: [
    { type: 'hill', position: [0, 0], radius: 2, height: 3 },
    { type: 'valley', position: [0, 0], radius: 1, depth: 1 },
  ] };
  const prepared = api.prepareTerrainFeatures(terrain);
  close(api.getTerrainHeight(0, 0, terrain, prepared), 1.8);
  close(api.getCourseHeight(0, 0, terrain, prepared), 2);
  close(api.getCourseHeight(10, 10, terrain, prepared), 0);
  for (let x = -3; x <= 3; x += 0.25) {
    assert.equal(api.getTerrainHeight(x, 0, terrain), api.getTerrainHeight(x, 0, terrain, prepared));
  }
});
test('spline and fairway sampling preserve endpoints and influence', options, () => {
  const path = { points: [[0, 0], [0, 10]], width: 2, edgeWidth: 1, startHeight: 1, endHeight: 3 };
  const spline = api.createTerrainSpline(path);
  close(api.sampleTerrainSpline(0, 0, spline).height, 1);
  close(api.sampleTerrainSpline(0, 10, spline).height, 3);
  close(api.sampleTerrainSpline(0, 5, spline).influence, 1);
  close(api.sampleTerrainSpline(5, 5, spline).influence, 0);
  const fairway = api.createFairwaySampler({ ...path, shoulder: 2 });
  close(api.getFairwayInfluence(0, 5, fairway), 1);
  close(api.getFairwayInfluence(2, 5, fairway), 0.5);
  close(api.getFairwayInfluence(4, 5, fairway), 0);
});
test('height cache and placement share prepared data', options, () => {
  const terrain = { baseHeight: -0.2, features: [{ type: 'hill', position: [0, 0], height: 2 }] };
  const prepared = api.prepareTerrainFeatures(terrain);
  const sampler = api.createTerrainHeightSampler(terrain, prepared, { maxEntries: 2 });
  close(sampler.heightAt(0, 0), 2);
  close(sampler.heightAt(0, 0), 2);
  assert.deepEqual(sampler.stats(), { entries: 1, hits: 1, misses: 1, hitRate: 0.5 });
  sampler.heightAt(1, 0); sampler.heightAt(2, 0);
  assert.equal(sampler.stats().entries, 2);
  assert.deepEqual(api.alignPositionToCourse([0, 9, 0], terrain, 1, prepared), [0, 3, 0]);
  assert.deepEqual(api.alignObjectToTerrain({ terrainAlign: true, position: [0, 1, 0] }, terrain, prepared).position, [0, 3, 0]);
  sampler.clear(); assert.equal(sampler.stats().entries, 0);
});
