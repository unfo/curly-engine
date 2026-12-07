import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';
import { loadChem } from './helpers/load.mjs';

test('Chem namespace loads in plain node', () => {
  const Chem = loadChem();
  assert.ok(Chem.util.mulberry32(1)() < 1);
  assert.equal(Chem.util.clamp(5, 0, 3), 3);
  assert.deepEqual(Chem.util.shuffle([1, 2, 3], Chem.util.mulberry32(7)).sort(), [1, 2, 3]);
});

test('app shell: 6 tabs, each activates its panel', async () => {
  const { window, errors } = await loadApp({ lang: 'en-US' });
  const d = window.document;
  const tabs = [...d.querySelectorAll('[role=tab]')];
  assert.equal(tabs.length, 6);
  assert.ok(d.querySelector('header h1').textContent.length > 0);
  for (const id of tabs.map((x) => x.dataset.tab)) {
    d.querySelector(`[data-tab=${id}]`).click();
    const t = d.querySelector(`[data-tab=${id}]`);
    assert.equal(t.getAttribute('aria-selected'), 'true');
    assert.equal(window.location.hash, '#' + id);
    if (id !== 'basics' && id !== 'naming' && id !== 'groups' && id !== 'molecules' && id !== 'quiz' && id !== 'sandbox') assert.match(d.querySelector('[role=tabpanel]').textContent, new RegExp('Coming soon: ' + id));
  }
  assert.deepEqual(errors, []);
});

test('tokens present for light and dark', async () => {
  const { window } = await loadApp({});
  const css = window.document.querySelector('style').textContent;
  assert.match(css, /--bg:#f7f7f5/);
  assert.match(css, /prefers-color-scheme: dark/);
  assert.match(css, /--bg:#14161a/);
});

test('tab labels differ between fi and en', async () => {
  const en = await loadApp({ lang: 'en-US' });
  const fi = await loadApp({ lang: 'fi-FI' });
  const txt = (w) => [...w.window.document.querySelectorAll('[role=tab]')].map((x) => x.textContent).join('|');
  assert.notEqual(txt(en), txt(fi));
  assert.match(txt(fi), /Perusteet/);
});
