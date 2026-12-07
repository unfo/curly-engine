import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang) {
  const app = await loadApp({ lang });
  app.window.document.querySelector('[data-tab=basics]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');

for (const lang of ['en-US', 'fi-FI']) {
  test(`basics renders in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    assert.ok(!p.textContent.includes('⟦'));
    assert.equal(p.querySelectorAll('details').length, 7);
    assert.equal(p.querySelectorAll('details[open]').length, 1);
    assert.ok(p.querySelectorAll('svg.mol').length >= 8);
    assert.deepEqual(errors, []);
  });
}

test('show all atoms adds H atoms', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  const before = p.querySelectorAll('.hatom').length;
  const cb = p.querySelector('input[type=checkbox]');
  cb.checked = true;
  cb.dispatchEvent(new window.Event('change'));
  assert.ok(p.querySelectorAll('.hatom').length > before);
});

test('FI differs from EN; wiki links safe', async () => {
  const en = panel((await open('en-US')).window);
  const fi = panel((await open('fi-FI')).window);
  assert.notEqual(en.textContent, fi.textContent);
  const links = [...en.querySelectorAll('a.wiki')];
  assert.ok(links.length > 5);
  for (const a of links) {
    assert.match(a.getAttribute('href'), /wikipedia\.org/);
    assert.match(a.getAttribute('rel'), /noopener/);
  }
});

test('language switch re-renders', async () => {
  const { window, errors } = await open('en-US');
  const before = panel(window).textContent;
  window.Chem.i18n.setLang('fi');
  assert.notEqual(panel(window).textContent, before);
  assert.ok(!panel(window).textContent.includes('⟦'));
  assert.deepEqual(errors, []);
});
