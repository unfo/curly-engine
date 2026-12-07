import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang) {
  const app = await loadApp({ lang });
  app.window.document.querySelector('[data-tab=naming]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');

for (const lang of ['en-US', 'fi-FI']) {
  test(`naming renders in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    assert.ok(!p.textContent.includes('⟦'));
    assert.equal(p.querySelectorAll('.naming-table tbody tr').length, 10 + 9);
    assert.equal(p.querySelectorAll('.naming-chips button').length, 16);
    assert.deepEqual(errors, []);
  });
}

test('all examples selectable; segments concatenate to name', async () => {
  const { window, Chem } = await open('en-US');
  const p = panel(window);
  const ex = JSON.parse(JSON.stringify(Chem.data.namingExamples));
  for (const e of ex) {
    p.querySelector(`.naming-chips [data-id="${e.id}"]`).click();
    const segs = p.querySelector('.name-segs').textContent;
    assert.equal(segs, Chem.naming.name(e.spec).en.full);
    assert.ok(p.querySelector('svg.mol'));
  }
});

test('group segment highlights atoms', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  p.querySelector('[data-id=ethanol]').click();
  const dis = p.querySelector('.naming-explain').parentNode;
  assert.equal(dis.querySelectorAll('svg .hl').length, 0);
  p.querySelector('.seg-group').click();
  assert.ok(dis.querySelectorAll('svg .hl').length >= 1);
});

test('FI name of butan-2-ol is butan-2-oli', async () => {
  const { window } = await open('fi-FI');
  const p = panel(window);
  p.querySelector('[data-id=butan-2-ol]').click();
  assert.equal(p.querySelector('.name-segs').textContent, 'butan-2-oli');
  assert.match(p.querySelector('.naming-names').textContent, /butan-2-oli/);
});

test('stem row shows chain; sandbox button navigates', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  p.querySelector('[data-n="4"]').click();
  assert.match(p.querySelector('.naming-count').textContent, /4/);
  p.querySelector('[data-id=butan-2-ol]').click();
  const calls = [];
  const orig = window.Chem.app.go;
  window.Chem.app.go = (id, prm) => calls.push([id, JSON.parse(JSON.stringify(prm))]);
  p.querySelector('.naming-go').click();
  window.Chem.app.go = orig;
  assert.equal(calls[0][0], 'sandbox');
  assert.deepEqual(calls[0][1].spec, JSON.parse(JSON.stringify(window.Chem.data.namingExamples.find((e) => e.id === 'butan-2-ol').spec)));
});
