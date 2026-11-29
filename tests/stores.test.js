import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfileStorage, PROFILE_KEY } from '../src/store/profileStorage.js';
import { createShotSlice } from '../src/store/shotSlice.js';
import { createSessionSlice } from '../src/store/sessionSlice.js';
import { createProgressSlice } from '../src/store/progressSlice.js';

const courses = [{ id: 'a', name: 'A', par: 2 }, { id: 'b', name: 'B', par: 3 }];
function store(factory) {
  let state;
  const get = () => state;
  const set = (update) => { state = { ...state, ...(typeof update === 'function' ? update(state) : update) }; };
  state = factory(set, get);
  return get;
}
function setup() {
  const progress = store((set, get) => createProgressSlice(set, get, courses));
  const game = store((set, get) => ({ ...createSessionSlice(set, get, courses, progress), ...createShotSlice(set, get) }));
  return { game, progress };
}
function memoryStorage(initial) {
  let raw = initial;
  let writes = 0;
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; writes++; } };
  return { storage, getWrites: () => writes, getValue: () => JSON.parse(raw) };
}
test('legacy profile hydrates both fields independently and preserves sibling fields', () => {
  const m = memoryStorage(JSON.stringify({ state: { bestScores: { a: 3 }, clubColor: 'red' }, version: 0 }));
  const scores = createProfileStorage('bestScores', () => m.storage);
  const settings = createProfileStorage('clubColor', () => m.storage);
  assert.deepEqual(scores.getItem(PROFILE_KEY).state, { bestScores: { a: 3 } });
  assert.deepEqual(settings.getItem(PROFILE_KEY).state, { clubColor: 'red' });
  scores.setItem(PROFILE_KEY, { state: { bestScores: { a: 2 } }, version: 0 });
  settings.setItem(PROFILE_KEY, { state: { clubColor: 'green' }, version: 0 });
  assert.deepEqual(m.getValue().state, { bestScores: { a: 2 }, clubColor: 'green' });
  settings.setItem(PROFILE_KEY, { state: { clubColor: 'green' }, version: 0 });
  assert.equal(m.getWrites(), 2);
  scores.removeItem(PROFILE_KEY);
  assert.deepEqual(m.getValue().state, { clubColor: 'green' });
});
test('corrupt or missing profile is ignored', () => {
  const m = memoryStorage('not JSON');
  const storage = createProfileStorage('bestScores', () => m.storage);
  assert.equal(storage.getItem(PROFILE_KEY), null);
  assert.equal(createProfileStorage('bestScores', () => undefined).getItem(PROFILE_KEY), null);
});
test('course completion records best score, unlocks next and ignores duplicate completion', () => {
  const { game, progress } = setup();
  assert.equal(game().selectCourse(1), false);
  game().recordStroke(); game().recordStroke(); game().completeHole(); game().completeHole();
  assert.equal(game().results.length, 1);
  assert.equal(progress().bestScores.a, 2);
  assert.equal(progress().isCourseUnlocked(1), true);
  game().restartCourse();
  for (let i = 0; i < 4; i++) game().recordStroke();
  game().completeHole();
  assert.equal(progress().bestScores.a, 2);
  game().nextCourse();
  assert.equal(game().courseIndex, 1);
  assert.equal(game().strokes, 0);
});
test('reset clears pending shots, preserves progress, and sequence remains monotonic', () => {
  const { game, progress } = setup();
  progress().recordBestScore('a', 3);
  assert.equal(game().requestShot(.7, 1), true);
  assert.equal(game().requestShot(.7, 1), false);
  const id = game().shotRequest.id;
  game().resetGame();
  assert.equal(game().shotRequest, null);
  assert.equal(progress().bestScores.a, 3);
  game().requestShot(.5, 0);
  assert.ok(game().shotRequest.id > id);
  game().clearShotRequest(id);
  assert.ok(game().shotRequest);
  game().clearProgress();
  assert.deepEqual(progress().bestScores, {});
  assert.equal(game().shotRequest, null);
});
