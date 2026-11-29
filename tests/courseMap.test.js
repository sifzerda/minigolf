import test from 'node:test';
import assert from 'node:assert/strict';
import { getFloorPolygons, polygonToPath, ringToPath } from '../src/renderers/courseMap/mapGeometry.js';
import { getBounds } from '../src/renderers/courseMap/mapBounds.js';
import { createMapProjection } from '../src/renderers/courseMap/mapProjection.js';
import { isXZ } from '../src/utils/coordinates.js';
const ring = [[-2,-4],[2,-4],[2,4],[-2,4]];
const identity = (x,z) => [x,z];
test('legacy and multipolygon floors preserve holes', () => {
  assert.deepEqual(getFloorPolygons({type:'floor',points:ring}), [[ring]]);
  const hole = [[0,0],[1,0],[1,1]];
  const polygons = [[ring,hole]];
  assert.deepEqual(getFloorPolygons({type:'floor',polygons}), polygons);
  assert.equal(polygonToPath(polygons[0],identity),'M -2 -4 L 2 -4 L 2 4 L -2 4 Z M 0 0 L 1 0 L 1 1 Z');
});
test('invalid coordinates and short rings are rejected', () => {
  assert.equal(isXZ([NaN,1]),false);
  assert.equal(ringToPath([[0,0],[1,1],[Infinity,2]],identity),'');
  assert.deepEqual(getFloorPolygons({type:'block',points:ring}),[]);
});
test('empty course bounds retain original fallback', () => {
  assert.deepEqual(getBounds({}),{minX:-4,maxX:4,minZ:-10,maxZ:10});
});
test('floor bounds and projection retain aspect ratio and padding', () => {
  const bounds=getBounds({sections:[{type:'floor',points:ring}]});
  assert.deepEqual(bounds,{minX:-2,maxX:2,minZ:-4,maxZ:4});
  const {scale,project}=createMapProjection(bounds);
  assert.equal(scale,47.5);
  assert.deepEqual(project(0,0),[160,220]);
  assert.deepEqual(project(-2,-4),[65,30]);
  assert.deepEqual(project(2,4),[255,410]);
});
test('rotated ramp footprint contributes to preview bounds', () => {
  const bounds=getBounds({ramps:[{position:[10,0,20],size:[2,1,6],angle:Math.PI/2}]});
  assert.deepEqual(bounds,{minX:7,maxX:13,minZ:19,maxZ:21});
});
test('ball and hole positions extend bounds; degenerate bounds remain finite', () => {
  assert.deepEqual(getBounds({ballStart:[-3,0,2],hole:{position:[4,0,-6]}}),{minX:-3,maxX:4,minZ:-6,maxZ:2});
  const {scale,project}=createMapProjection(getBounds({ballStart:[1,0,1]}));
  assert.ok(Number.isFinite(scale));
  assert.deepEqual(project(1,1),[160,220]);
});
