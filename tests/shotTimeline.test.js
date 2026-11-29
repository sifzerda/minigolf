import test from 'node:test';
import assert from 'node:assert/strict';
import { createShotTimeline, advanceShotTimeline, resetShotTimeline, getSwingOffset, backswingOffset } from '../src/ecs/systems/ShotTimeline.js';
const DT = 1 / 60;
const position = { x: 1, y: 2, z: 3 };
const shot = { id: 1, angle: 0.5, power: 0.7, jump: true };
const setup = () => ({ timeline: createShotTimeline(), state: { shotRequest: shot } });
const step = (timeline, state) => advanceShotTimeline(timeline, state, position, DT);

test('impact occurs on the sixth fixed step and only once', () => {
  const { timeline, state } = setup();
  for (let i = 0; i < 5; i++) assert.equal(step(timeline, state), null);
  assert.deepEqual(step(timeline, state), shot);
  assert.equal(timeline.phase, 'impact');
  state.shotRequest = null;
  for (let i = 0; i < 30; i++) assert.equal(step(timeline, state), null);
  assert.equal(timeline.phase, 'idle');
});
test('cancelled windup never returns a shot', () => {
  const { timeline, state } = setup();
  step(timeline, state);
  state.shotRequest = null;
  for (let i = 0; i < 10; i++) assert.equal(step(timeline, state), null);
  assert.equal(timeline.phase, 'idle');
});
test('reset clears shot and visual state', () => {
  const { timeline, state } = setup();
  step(timeline, state);
  resetShotTimeline(timeline);
  assert.deepEqual(timeline, createShotTimeline());
});
test('completion cancels an in-flight request', () => {
  const { timeline, state } = setup();
  step(timeline, state);
  state.completed = true;
  assert.equal(step(timeline, state), null);
  assert.equal(timeline.phase, 'idle');
});
test('charge offset and original position are retained at release', () => {
  const timeline = createShotTimeline();
  step(timeline, { charging: true, power: 0.2 });
  step(timeline, { shotRequest: shot });
  assert.equal(timeline.startOffset, backswingOffset(0.2));
  assert.deepEqual(timeline.position, position);
  assert.notEqual(timeline.position, position);
  assert.ok(Number.isFinite(getSwingOffset(timeline, -0.14, false, 0.7)));
});
test('a second request waits until the preceding return finishes', () => {
  const { timeline, state } = setup();
  for (let i = 0; i < 6; i++) step(timeline, state);
  state.shotRequest = { ...shot, id: 2 };
  for (let i = 0; i < 15; i++) assert.equal(step(timeline, state), null);
  assert.equal(timeline.phase, 'idle');
  for (let i = 0; i < 5; i++) assert.equal(step(timeline, state), null);
  assert.equal(step(timeline, state).id, 2);
});
