import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeFrames } from '../src/dev/frameMetrics.js';
import { installDiagnostics, recordDiagnostic, publishFrameMetrics } from '../src/dev/diagnostics.js';
test('frame metrics use elapsed intervals rather than averaging instantaneous FPS', () => {
  assert.deepEqual(summarizeFrames([10,30]), {fps:50, meanMs:20, p95Ms:30, maxMs:30, frames:2});
});
test('invalid intervals and empty samples are safe', () => {
  assert.equal(summarizeFrames([NaN,0,-1,Infinity]).frames,0);
  assert.equal(summarizeFrames([20, NaN]).fps,50);
});
test('diagnostic history is bounded and resettable', () => {
  const cleanup = installDiagnostics();
  try {
    globalThis.miniGolfDiagnostics.reset();
    for(let i=0;i<205;i++) recordDiagnostic('test',{i});
    publishFrameMetrics({fps:45});
    const result = globalThis.miniGolfDiagnostics.snapshot();
    assert.equal(result.events.length,200);
    assert.equal(result.events[0].i,5);
    assert.equal(result.latest.fps,45);
    globalThis.miniGolfDiagnostics.reset();
    assert.deepEqual(globalThis.miniGolfDiagnostics.snapshot(),{latest:null,events:[]});
  } finally { cleanup(); }
  assert.equal(globalThis.miniGolfDiagnostics,undefined);
});
