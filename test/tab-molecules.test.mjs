import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang, go) {
  const app = await loadApp({ lang });
  if (go) app.window.Chem.app.go('molecules', go);
  else app.window.document.querySelector('[data-tab=molecules]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');
const ids = (p) => [...p.querySelectorAll('.mol-item')].map((b) => b.dataset.mol);
function type(w, p, v) {
  const i = p.querySelector('.mols-search');
  i.value = v;
  i.dispatchEvent(new w.Event('input', { bubbles: true }));
}

for (const lang of ['en-US', 'fi-FI']) {
  test(`molecules renders in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    assert.ok(!p.textContent.includes('⟦'));
    assert.equal(ids(p).length, window.Chem.mol.all().length);
    p.querySelector('.mol-item').click();
    assert.ok(!p.textContent.includes('⟦'));
    assert.deepEqual(errors, []);
  });
}

test('search finds caffeine by FI and EN name', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  type(window, p, 'kofeiini');
  assert.ok(ids(p).includes('caffeine'));
  type(window, p, 'caffeine');
  assert.ok(ids(p).includes('caffeine'));
  type(window, p, 'zzzz');
  assert.equal(ids(p).length, 0);
});

test('category chip filters', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  p.querySelector('[data-cat=controlled]').click();
  const want = JSON.parse(JSON.stringify(window.Chem.mol.byCategory('controlled').map((m) => m.id).sort()));
  assert.deepEqual(ids(p).sort(), want);
  assert.ok(want.length > 0);
});

test('deep link selects molecule; controlled shows note', async () => {
  const { window } = await open('en-US', { mol: 'morphine' });
  const p = panel(window);
  assert.equal(p.querySelector('.mol-item[aria-current=true]').dataset.mol, 'morphine');
  assert.ok(p.querySelector('.mol-note'));
  p.querySelector('[data-mol=ethanol]').click();
  assert.equal(p.querySelector('.mol-note'), null);
});

test('practice mode hides name until reveal, resets on change', async () => {
  const { window } = await open('en-US', { mol: 'ethanol' });
  const p = panel(window);
  assert.ok(p.querySelector('.mol-name'));
  p.querySelector('.mol-practice').click();
  assert.equal(p.querySelector('.mol-name'), null);
  assert.equal(p.querySelector('.mol-clue'), null);
  p.querySelector('.mol-reveal').click();
  assert.equal(p.querySelector('.mol-name').textContent, 'Ethanol');
  p.querySelector('[data-mol=acetone]').click();
  assert.equal(p.querySelector('.mol-name'), null);
  assert.ok(p.querySelector('.mol-reveal'));
});

test('group chip highlights group', async () => {
  const { window } = await open('en-US', { mol: 'ethanol' });
  const p = panel(window);
  assert.equal(p.querySelector('.mol-svg .hl'), null);
  p.querySelector('[data-group=alcohol]').click();
  assert.ok(p.querySelector('.mol-svg .hl[data-group=alcohol]'));
});

for (const lang of ['en-US', 'fi-FI']) {
  test(`salt deck section renders in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    const d = p.querySelector('details.deck');
    assert.ok(d);
    assert.equal(d.querySelectorAll('.deck-item').length, 10);
    assert.ok(d.querySelector('[data-deck=table_salt] .deck-formula').textContent === 'NaCl');
    assert.ok(d.querySelector('[data-deck=quartz] .deck-ions').textContent.length > 5);
    assert.ok(!p.textContent.includes('⟦'));
    assert.deepEqual(errors, []);
  });
}

test('search finds NaCl by ruokasuola and table salt', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  for (const s of ['ruokasuola', 'table salt']) {
    type(window, p, s);
    const items = [...p.querySelectorAll('.deck-item')].map((x) => x.dataset.deck);
    assert.deepEqual(items, ['table_salt'], s);
  }
  type(window, p, 'zzzz');
  assert.equal(p.querySelectorAll('.deck-item').length, 0);
});
