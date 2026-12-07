import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

function fixture(C) {
  C.data.ui['t.hello'] = { en: 'Hello {name}, {n}!', fi: 'Moi {name}, {n}!' };
  C.data.ui['t.only_en'] = { en: 'English only' };
}

test('default language from navigator', () => {
  assert.equal(loadChem({ language: 'fi-FI' }).i18n.lang(), 'fi');
  assert.equal(loadChem({ language: 'en-GB' }).i18n.lang(), 'en');
  assert.equal(loadChem({ language: 'de' }).i18n.lang(), 'en');
});

test('setLang persists, sets html lang, fires listeners', () => {
  const C = loadChem();
  const seen = [];
  C.i18n.onChange((l) => seen.push(l));
  C.i18n.setLang('fi');
  assert.equal(C.i18n.lang(), 'fi');
  assert.deepEqual(seen, ['fi']);
  assert.equal(C.__document.documentElement.lang, 'fi');
  assert.equal(JSON.parse(C.__store['chemtutor.v1']).lang, 'fi');
});

test('persisted language overrides navigator', () => {
  const store = { 'chemtutor.v1': JSON.stringify({ lang: 'fi' }) };
  const ls = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem() {} };
  assert.equal(loadChem({ language: 'en-US', localStorage: ls }).i18n.lang(), 'fi');
});

test('t replaces {var} and picks language', () => {
  const C = loadChem();
  fixture(C);
  assert.equal(C.t('t.hello', { name: 'A', n: 3 }), 'Hello A, 3!');
  C.i18n.setLang('fi');
  assert.equal(C.t('t.hello', { name: 'A', n: 0 }), 'Moi A, 0!');
  assert.equal(C.t('t.only_en'), 'English only');
});

test('pick falls back to en', () => {
  const C = loadChem();
  assert.equal(C.pick({ en: 'a', fi: 'b' }), 'a');
  C.i18n.setLang('fi');
  assert.equal(C.pick({ en: 'a', fi: 'b' }), 'b');
  assert.equal(C.pick({ en: 'a' }), 'a');
});

test('missing key returns marker and warns once', () => {
  const C = loadChem();
  const warns = [];
  const orig = console.warn;
  console.warn = (...a) => warns.push(a.join(' '));
  try {
    assert.equal(C.t('nope.key'), '⟦nope.key⟧');
    C.t('nope.key');
  } finally { console.warn = orig; }
  assert.equal(warns.length, 1);
});
