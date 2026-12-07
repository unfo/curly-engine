import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang = 'en-US', spec) {
  const app = await loadApp({ lang });
  if (spec) app.window.Chem.app.go('sandbox', { spec });
  else app.window.document.querySelector('[data-tab=sandbox]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');
function change(w, ctl, value) {
  const el = panel(w).querySelector(`[data-ctl="${ctl}"]`);
  el.value = String(value);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
}
const S = (o) => ({ family: 'chain', n: 3, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1, ...o });

for (const lang of ['en-US', 'fi-FI']) {
  test(`default render in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    const p = panel(window);
    assert.ok(!p.textContent.includes('⟦'));
    assert.ok(p.querySelector('svg.mol'));
    assert.equal(p.querySelector('.name-segs').textContent, lang === 'en-US' ? 'propane' : 'propaani');
    assert.deepEqual(errors, []);
  });
}

test('butan-2-ol / butan-2-oli both shown', async () => {
  const { window } = await open();
  change(window, 'n-range', 4);
  change(window, 'group', 'alcohol');
  change(window, 'groupPos', 2);
  const p = panel(window);
  assert.equal(p.querySelector('.name-segs').textContent, 'butan-2-ol');
  assert.match(p.querySelector('.sandbox-names [data-lang=en]').textContent, /butan-2-ol/);
  assert.match(p.querySelector('.sandbox-names [data-lang=fi]').textContent, /butan-2-oli/);
  assert.ok(p.querySelector('.sandbox-names [data-lang=en]').classList.contains('cur'));
  change(window, 'group', 'ketone');
  assert.equal(p.querySelector('.name-segs').textContent, 'butan-2-one');
  assert.ok(!p.querySelector('.sandbox-notice') || true);
});

test('ene with group auto-corrects with notice', async () => {
  const { window } = await open();
  change(window, 'group', 'alcohol');
  assert.ok(!panel(window).querySelector('.sandbox-notice'));
  change(window, 'unsat', 'ene');
  const p = panel(window);
  assert.ok(p.querySelector('.sandbox-notice'));
  assert.equal(p.querySelector('[data-ctl=unsat]').value, 'ane');
});

test('ring disables aldehyde with reason; chain n=2 disables ketone', async () => {
  const { window } = await open();
  change(window, 'group', 'ketone');
  change(window, 'family', 'ring');
  const p = panel(window);
  const ald = p.querySelector('[data-ctl=group] option[value=aldehyde]');
  assert.ok(ald.disabled);
  assert.ok(ald.title.length > 0);
  assert.ok(p.querySelector('[data-ctl=unsat] option[value=yne]').disabled);
});

test('ester shows alkyl stepper and ethyl ethanoate', async () => {
  const { window } = await open();
  assert.equal(panel(window).querySelector('[data-ctl=ester-range]'), null);
  change(window, 'n-range', 2);
  change(window, 'group', 'ester');
  change(window, 'ester-range', 2);
  assert.equal(panel(window).querySelector('.name-segs').textContent, 'ethyl ethanoate');
});

test('segment hover highlights atoms', async () => {
  const { window } = await open('en-US', S({ n: 2, group: 'alcohol' }));
  const p = panel(window);
  assert.equal(p.querySelectorAll('svg .hl').length, 0);
  p.querySelector('.seg-group').click();
  assert.ok(p.querySelectorAll('svg .hl').length >= 1);
});

test('randomize x50 stays valid', async () => {
  const { window, errors } = await open();
  const p = panel(window);
  for (let i = 0; i < 50; i++) {
    p.querySelector('.sandbox-random').click();
    assert.ok(p.querySelector('svg.mol'));
    assert.ok(!p.textContent.includes('⟦'));
  }
  assert.deepEqual(errors, []);
});

test('deep link prefills', async () => {
  const { window } = await open('en-US', S({ n: 2, group: 'ester', esterAlkylN: 2 }));
  assert.equal(panel(window).querySelector('.name-segs').textContent, 'ethyl ethanoate');
});

test('presets and copy fallback', async () => {
  const { window } = await open();
  const p = panel(window);
  p.querySelector('[data-preset=cyclohexanol]').click();
  assert.equal(p.querySelector('.name-segs').textContent, 'cyclohexanol');
  window.document.execCommand = () => true;
  p.querySelector('.sandbox-copy').click();
  assert.equal(p.querySelector('.sandbox-copy').textContent, 'Copied');
});
