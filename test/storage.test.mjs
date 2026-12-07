import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const plain = (o) => JSON.parse(JSON.stringify(o));

const KEY = 'chemtutor.v1';

test('defaults when empty', () => {
  const C = loadChem();
  assert.deepEqual(plain(C.storage.get()), { stats: {}, bestStreak: 0, rounds: 0 });
});

test('patch merges shallowly, stats one level deep', () => {
  const C = loadChem();
  C.storage.patch({ stats: { a: { seen: 1, correct: 1 } }, rounds: 2 });
  C.storage.patch({ stats: { b: { seen: 3, correct: 2 } }, bestStreak: 5 });
  C.storage.patch({ stats: { a: { seen: 4, correct: 3 } } });
  const g = C.storage.get();
  assert.deepEqual(plain(g.stats), { a: { seen: 4, correct: 3 }, b: { seen: 3, correct: 2 } });
  assert.equal(g.rounds, 2);
  assert.equal(g.bestStreak, 5);
  assert.ok(C.__store[KEY]);
});

test('reset clears', () => {
  const C = loadChem();
  C.storage.patch({ rounds: 9 });
  C.storage.reset();
  assert.equal(C.storage.get().rounds, 0);
  assert.equal(C.__store[KEY], undefined);
});

test('corrupt JSON gives defaults', () => {
  const C = loadChem();
  C.__store[KEY] = '{not json';
  assert.deepEqual(plain(C.storage.get()), { stats: {}, bestStreak: 0, rounds: 0 });
  C.__store[KEY] = '[1]';
  assert.equal(C.storage.get().rounds, 0);
});

test('throwing localStorage falls back to memory', () => {
  const boom = () => { throw new Error('denied'); };
  const C = loadChem({ localStorage: { getItem: boom, setItem: boom, removeItem: boom } });
  assert.deepEqual(plain(C.storage.get()), { stats: {}, bestStreak: 0, rounds: 0 });
  C.storage.patch({ rounds: 3 });
  assert.equal(C.storage.get().rounds, 3);
  C.storage.reset();
  assert.equal(C.storage.get().rounds, 0);
});
