import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_ENVIRONMENT, resolveEnvironment } from '../src/environment/environmentConfig.js';
import { TREE_POSITIONS, getTreePositions, getEnvironmentBounds, GROUND_Y } from '../src/environment/environmentLayout.js';

test('all courses inherit the same defaults', () => {
  assert.deepEqual(resolveEnvironment(), DEFAULT_ENVIRONMENT);
  assert.deepEqual(resolveEnvironment({}), DEFAULT_ENVIRONMENT);
});
test('appearance overrides do not modify shared settings', () => {
  const result = resolveEnvironment({ ground: '#123456', lighting: { intensity: 1 } });
  assert.equal(result.ground, '#123456');
  assert.equal(result.lighting.intensity, 1);
  assert.equal(result.lighting.ambient, DEFAULT_ENVIRONMENT.lighting.ambient);
  assert.deepEqual(resolveEnvironment(), DEFAULT_ENVIRONMENT);
});
test('trees retain fixed positions, grounded at shared ground height', () => {
  assert.equal(TREE_POSITIONS.length, 20);
  assert.ok(TREE_POSITIONS.every(p => p[1] === GROUND_Y));
  assert.deepEqual(getTreePositions({ minX: -5, maxX: 5, minZ: -5, maxZ: 5 }), TREE_POSITIONS);
});
test('large courses exclude overlapping trees without relocating others', () => {
  const bounds = getEnvironmentBounds({ minX: -4, maxX: 4, minZ: -4, maxZ: 4 }, { width: 60, length: 20 });
  const result = getTreePositions(bounds);
  assert.ok(result.length < TREE_POSITIONS.length && result.length > 0);
  assert.ok(result.every(p => TREE_POSITIONS.includes(p)));
  assert.ok(result.every(([x,,z]) => x < -32 || x > 32 || z < -12 || z > 12));
});
