import test from 'node:test';
import assert from 'node:assert/strict';
import { createPipeParts } from '../src/renderers/obstacles/pipeParts.js';
import { getGraphicsPreset, normalizeGraphicsQuality } from '../src/store/graphicsPresets.js';

test('pipe instances preserve original collider transforms and dimensions', () => {
  for (const segments of [8, 16, 32]) {
    const radius = 0.8, thickness = 0.12, length = 5;
    const center = (radius + (radius + thickness)) / 2;
    const parts = createPipeParts(radius, thickness, length, segments);
    assert.equal(parts.length, segments);
    parts.forEach((part, i) => {
      const angle = (i / segments) * Math.PI * 2;
      assert.deepEqual(part.position, [Math.cos(angle) * center, Math.sin(angle) * center, 0]);
      assert.deepEqual(part.rotation, [0, 0, angle + Math.PI / 2]);
      assert.deepEqual(part.size, [2 * center * Math.tan(Math.PI / segments) + 0.01, thickness, length]);
    });
  }
});
test('balanced quality preserves previous rendering targets', () => {
  assert.deepEqual(getGraphicsPreset('balanced'), { dpr: [1, 1.25], shadows: 'soft', decorationShadows: true, animateDecorations: true, fps: 45, idleFps: 10 });
});
test('quality settings fall back safely and low disables costly decoration effects', () => {
  for (const value of [undefined, null, 'invalid', 'constructor']) assert.equal(normalizeGraphicsQuality(value), 'balanced');
  assert.equal(getGraphicsPreset('low').shadows, false);
  assert.equal(getGraphicsPreset('low').animateDecorations, false);
  assert.equal(getGraphicsPreset('high').fps, 60);
});
