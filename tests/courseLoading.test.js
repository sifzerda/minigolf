import test from 'node:test';
import assert from 'node:assert/strict';
import { createCourseLoader } from '../src/courses/courseLoader.js';
import { courses } from '../src/courses/courseMetadata.js';
import { requestWorker } from '../src/terrain/workerRequest.js';
import { readFileSync } from 'node:fs';

test('all course metadata matches original literal definitions', () => {
  assert.equal(courses.length, 18);
  for (const course of courses) {
    const source = readFileSync(new URL(`../src/courses/course${String(course.number).padStart(2,'0')}.js`, import.meta.url), 'utf8');
    assert.ok(source.includes(`id: "${course.id}"`));
    assert.ok(source.includes(`name: "${course.name}"`));
    assert.match(source, new RegExp(`^  par: ${course.par},`, 'm'));
  }
});
test('lazy loader deduplicates and caches course requests', async () => {
  let calls = 0;
  const course = {...courses[0], terrain: {width: 30}};
  const load = createCourseLoader(courses, {'./course01.js': async () => {calls++; return course;}});
  assert.equal(calls, 0);
  const a = load(0), b = load(0);
  assert.equal(a,b);
  assert.equal(await a,course);
  assert.equal(await load(0),course);
  assert.equal(calls,1);
  await assert.rejects(load(99), /not found/);
});
test('failed loads can retry; stale metadata is rejected', async () => {
  let calls = 0;
  const load = createCourseLoader(courses, {'./course01.js': async () => ++calls === 1 ? {...courses[0], par: 99} : courses[0]});
  await assert.rejects(load(0), /metadata mismatch/);
  assert.equal(await load(0),courses[0]);
});
test('worker success returns data and terminates worker', async () => {
  let terminated = 0;
  const worker = {postMessage(payload) {queueMicrotask(() => this.onmessage({data:{data:payload}}));}, terminate(){terminated++;}};
  assert.deepEqual(await requestWorker(() => worker, {x:1}), {x:1});
  assert.equal(terminated,1);
});
test('worker errors and timeout release worker', async () => {
  let terminated = 0;
  const worker = {postMessage(){}, terminate(){terminated++;}};
  await assert.rejects(requestWorker(() => worker, {}, 5), /timed out/);
  assert.equal(terminated,1);
  await assert.rejects(requestWorker(() => {throw new Error('unsupported');}, {}), /unsupported/);
});
