import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadApp } from './helpers/dom.mjs';
import { build } from '../tools/build.mjs';

const TABS = ['basics', 'naming', 'groups', 'molecules', 'quiz', 'sandbox'];
const panel = (w) => w.document.querySelector('[role=tabpanel]');
const text = (w) => w.document.getElementById('app').textContent;

for (const lang of ['en-US', 'fi-FI']) {
  test(`every tab via go and hash, no errors or missing markers (${lang})`, async () => {
    const { window, errors } = await loadApp({ lang });
    for (const id of TABS) {
      window.Chem.app.go(id);
      assert.equal(window.document.querySelector(`[data-tab=${id}]`).getAttribute('aria-selected'), 'true');
      assert.ok(panel(window).textContent.length > 50, id);
      assert.ok(!text(window).includes('⟦'), id);
    }
    for (const id of [...TABS].reverse()) {
      window.location.hash = id;
      window.dispatchEvent(new window.HashChangeEvent('hashchange'));
      assert.equal(window.document.querySelector(`[data-tab=${id}]`).getAttribute('aria-selected'), 'true');
      assert.ok(!text(window).includes('⟦'), id);
    }
    assert.deepEqual(errors, []);
  });
}

test('cross-tab links', async () => {
  const { window, errors } = await loadApp({ lang: 'en-US' });
  const d = window.document;
  window.Chem.app.go('groups');
  d.querySelector('.found-chip[data-mol]').click();
  assert.equal(d.querySelector('[data-tab=molecules]').getAttribute('aria-selected'), 'true');
  window.Chem.app.go('naming');
  d.querySelector('.naming-go').click();
  assert.equal(d.querySelector('[data-tab=sandbox]').getAttribute('aria-selected'), 'true');
  assert.ok(!text(window).includes('⟦'));
  assert.deepEqual(errors, []);
});

test('language toggle changes text in every tab and tracks <html lang>', async () => {
  const { window, errors } = await loadApp({ lang: 'en-US' });
  const d = window.document;
  assert.equal(d.documentElement.lang, 'en');
  for (const id of TABS) {
    window.Chem.app.go(id);
    const en = panel(window).textContent;
    window.Chem.i18n.setLang('fi');
    assert.equal(d.documentElement.lang, 'fi');
    const fi = panel(window).textContent;
    assert.notEqual(en, fi, id);
    assert.ok(!text(window).includes('⟦'), id);
    window.Chem.i18n.setLang('en');
    assert.equal(d.documentElement.lang, 'en');
  }
  assert.deepEqual(errors, []);
});

test('tab arrow-key navigation', async () => {
  const { window } = await loadApp({ lang: 'en-US' });
  const d = window.document;
  window.Chem.app.go('basics');
  const key = (k) => d.querySelector('[role=tab][aria-selected=true]').dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  key('ArrowRight');
  assert.equal(d.querySelector('[role=tab][aria-selected=true]').dataset.tab, 'naming');
  key('ArrowLeft'); key('ArrowLeft');
  assert.equal(d.querySelector('[role=tab][aria-selected=true]').dataset.tab, 'sandbox');
  key('Home');
  assert.equal(d.querySelector('[role=tab][aria-selected=true]').dataset.tab, 'basics');
});

test('a11y: buttons named, svg.mol titled, tab roles', async () => {
  const { window } = await loadApp({ lang: 'en-US' });
  const d = window.document;
  assert.ok(d.querySelector('[role=tablist]') && d.querySelector('[role=tabpanel]'));
  for (const id of TABS) {
    window.Chem.app.go(id);
    for (const b of d.querySelectorAll('button')) {
      const name = (b.textContent || '').trim() || b.getAttribute('aria-label') || b.getAttribute('title') || (b.querySelector('svg title') || {}).textContent;
      assert.ok(name, `${id}: unnamed button ${b.outerHTML.slice(0, 80)}`);
    }
    for (const s of d.querySelectorAll('svg.mol')) assert.ok(s.querySelector('title'), `${id}: svg.mol without title`);
  }
});

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('contrast of text tokens >= 4.5 in light and dark', () => {
  const css = fs.readFileSync(new URL('../src/styles/00-tokens.css', import.meta.url), 'utf8');
  const [light, dark] = [css.split('@media')[0], css.split('@media')[1]];
  const tok = (s, n) => s.match(new RegExp('--' + n + ':(#[0-9a-fA-F]{6})'))[1];
  for (const [name, s] of [['light', light], ['dark', dark]]) {
    const pairs = [['ink', 'bg'], ['ink', 'panel'], ['ink-2', 'panel']];
    for (const [f, b] of pairs) assert.ok(ratio(tok(s, f), tok(s, b)) >= 4.5, `${name} ${f} on ${b}`);
  }
});

test('size and first render budget', async () => {
  const { out } = build();
  assert.ok(fs.statSync(out).size < 1.5 * 1024 * 1024);
  const t0 = Date.now();
  const { window } = await loadApp({ lang: 'en-US' });
  for (const id of TABS) window.Chem.app.go(id);
  assert.ok(Date.now() - t0 < 5000);
  window.Chem.app.go('molecules');
  assert.ok(window.document.querySelectorAll('svg.mol').length < 10);
});
