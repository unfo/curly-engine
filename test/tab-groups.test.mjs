import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang) {
  const app = await loadApp({ lang });
  app.window.document.querySelector('[data-tab=groups]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');
const visible = (p) => [...p.querySelectorAll('.group-card')].filter((c) => !c.hidden).map((c) => c.dataset.group).sort();

for (const lang of ['en-US', 'fi-FI']) {
  test(`groups renders in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    assert.ok(!p.textContent.includes('⟦'));
    assert.equal(p.querySelectorAll('.group-card').length, 12);
    assert.deepEqual(errors, []);
  });
}

test('each card highlights its group', async () => {
  const p = panel((await open('en-US')).window);
  for (const c of p.querySelectorAll('.group-card')) {
    assert.ok(c.querySelector(`.hl[data-group=${c.dataset.group}]`), c.dataset.group);
  }
});

test('filters', async () => {
  const { window } = await open('en-US');
  const p = panel(window);
  const click = (f) => p.querySelector(`[data-filter=${f}]`).click();
  click('acidic');
  assert.deepEqual(visible(p), ['carboxylic_acid', 'phenol']);
  click('basic');
  assert.deepEqual(visible(p), ['amine']);
  click('all');
  assert.equal(visible(p).length, 12);
});

test('accordion and found-in chips', async () => {
  const { window, Chem } = await open('en-US');
  const p = panel(window);
  const cards = [...p.querySelectorAll('.group-card')];
  cards[0].querySelector('.group-head').click();
  assert.equal(p.querySelectorAll('.group-card.open').length, 1);
  cards[1].querySelector('.group-head').click();
  assert.equal(p.querySelectorAll('.group-card.open').length, 1);
  assert.ok(cards[1].classList.contains('open'));
  assert.ok(cards[1].querySelector('a.wiki'));
  for (const c of cards) {
    for (const chip of c.querySelectorAll('.found-chip')) assert.ok(Chem.mol.byId(chip.dataset.mol));
  }
  assert.ok(cards.some((c) => c.querySelector('.found-chip')));
  assert.equal(p.querySelectorAll('.groups-compare figure').length, 3);
  cards[0].querySelector('.group-head').click();
  assert.equal(p.querySelectorAll('.group-card.open').length, 1);
  cards[0].querySelector('.group-head').click();
  assert.equal(p.querySelectorAll('.group-card.open').length, 0);
});
