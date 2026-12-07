import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/dom.mjs';

async function open(lang = 'en-US', seed = 7) {
  const app = await loadApp({ lang });
  app.window.Chem.quiz.seed(seed);
  app.window.document.querySelector('[data-tab=quiz]').click();
  return app;
}
const panel = (w) => w.document.querySelector('[role=tabpanel]');
const key = (w, k) => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));

function answerAll(w, { useKeys = false } = {}) {
  const p = panel(w);
  p.querySelector('.quiz-startbtn').click();
  for (let n = 0; n < 10; n++) {
    assert.ok(p.querySelector('.quiz-progress').textContent.startsWith(`${n + 1}/`));
    if (p.querySelector('.quiz-checkbtn')) {
      if (useKeys) { key(w, '1'); key(w, 'Enter'); } else { p.querySelector('.quiz-opt').click(); p.querySelector('.quiz-checkbtn').click(); }
    } else if (useKeys) key(w, '1');
    else p.querySelector('.quiz-opt').click();
    assert.ok(p.querySelector('.quiz-feedback'), 'feedback shown');
    if (useKeys) key(w, 'Enter'); else p.querySelector('.quiz-next').click();
  }
}

for (const lang of ['en-US', 'fi-FI']) {
  test(`full round via clicks in ${lang}`, async () => {
    const { window, errors } = await open(lang);
    answerAll(window);
    const p = panel(window);
    assert.match(p.querySelector('.quiz-score').textContent, /\d+\/10/);
    assert.ok(!p.textContent.includes('⟦'));
    const st = JSON.parse(window.localStorage.getItem('chemtutor.v1'));
    const seen = Object.values(st.stats).reduce((a, s) => a + s.seen, 0);
    assert.equal(seen, 10);
    assert.equal(st.rounds, 1);
    assert.ok(st.bestStreak >= 0);
    p.querySelector('.quiz-newround').click();
    assert.ok(p.querySelector('.quiz-startbtn'));
    assert.ok(!p.textContent.includes('⟦'));
    assert.deepEqual(errors, []);
  });
}

test('round completes with keyboard only', async () => {
  const { window, errors } = await open('en-US', 3);
  answerAll(window, { useKeys: true });
  assert.match(panel(window).querySelector('.quiz-score').textContent, /\d+\/10/);
  assert.deepEqual(errors, []);
});

test('multi question toggles and checks', async () => {
  const { window } = await open('en-US', 14);
  const p = panel(window);
  p.querySelector('.quiz-startbtn').click();
  let found = false;
  for (let n = 0; n < 10 && !found; n++) {
    const chk = p.querySelector('.quiz-checkbtn');
    if (chk) {
      found = true;
      const o = p.querySelectorAll('.quiz-opt');
      o[0].click();
      assert.equal(p.querySelectorAll('.quiz-opt')[0].getAttribute('aria-pressed'), 'true');
      p.querySelectorAll('.quiz-opt')[1].click();
      assert.equal(p.querySelectorAll('[aria-pressed=true]').length, 2);
      p.querySelectorAll('.quiz-opt')[0].click();
      assert.equal(p.querySelectorAll('[aria-pressed=true]').length, 1);
      p.querySelector('.quiz-checkbtn').click();
      assert.ok(p.querySelector('.quiz-feedback'));
      assert.ok(p.querySelector('.quiz-icon'));
    } else { p.querySelector('.quiz-opt').click(); p.querySelector('.quiz-next').click(); }
  }
  assert.ok(found, 'a multi question appeared');
});

test('language toggle mid-question keeps state', async () => {
  const { window } = await open('en-US', 5);
  const p = () => panel(window);
  p().querySelector('.quiz-startbtn').click();
  p().querySelector('.quiz-opt').click();
  p().querySelector('.quiz-next').click();
  const before = p().querySelector('.quiz-progress').textContent;
  assert.equal(before, '2/10');
  window.document.querySelectorAll('.lang-toggle button')[1].click();
  assert.equal(p().querySelector('.quiz-progress').textContent, '2/10');
  p().querySelector('.quiz-opt').click();
  assert.ok(p().querySelector('.quiz-feedback'));
  window.document.querySelectorAll('.lang-toggle button')[0].click();
  assert.ok(p().querySelector('.quiz-feedback'));
  assert.equal(p().querySelectorAll('.quiz-opt.correct, .quiz-opt.wrong').length >= 1, true);
  assert.ok(!p().textContent.includes('⟦'));
});

test('reset needs two clicks', async () => {
  const { window } = await open();
  const p = panel(window);
  p.querySelector('.quiz-startbtn').click();
  p.querySelector('.quiz-opt').click();
  window.document.querySelector('[data-tab=basics]').click();
  window.document.querySelector('[data-tab=quiz]').click();
  const stats = () => window.localStorage.getItem('chemtutor.v1');
  assert.ok(stats());
  // current round resumes; finish via direct state reset path: go to end
  for (let n = 0; n < 10 && !p.querySelector('.quiz-newround'); n++) {
    if (!p.querySelector('.quiz-feedback')) {
      p.querySelector('.quiz-opt').click();
      if (p.querySelector('.quiz-checkbtn')) p.querySelector('.quiz-checkbtn').click();
    }
    p.querySelector('.quiz-next').click();
  }
  p.querySelector('.quiz-newround').click();
  p.querySelector('.quiz-reset').click();
  assert.ok(stats(), 'first click keeps data');
  assert.equal(p.querySelector('.quiz-reset').textContent, 'Click again to reset');
  p.querySelector('.quiz-reset').click();
  assert.equal(stats(), null);
});

for (const lang of ['en-US', 'fi-FI']) {
  test(`formula types answer, legend, view toggle in ${lang}`, async () => {
    const { window, errors } = await open(lang, 9);
    const p = panel(window);
    p.querySelectorAll('[data-topic] input, input[data-topic]').forEach((cb) => {
      if (!['structure_to_formula', 'name_formula_pair'].includes(cb.dataset.topic)) { cb.checked = false; cb.dispatchEvent(new window.Event('change')); }
    });
    p.querySelector('.quiz-startbtn').click();
    const typesSeen = new Set();
    for (let n = 0; n < 10; n++) {
      assert.ok(p.querySelector('.quiz-legend .chip'), 'ball legend');
      if (n === 0) {
        const before = p.querySelector('.quiz-prompt svg.mol').outerHTML;
        p.querySelector('[data-view=skeletal]').click();
        assert.notEqual(p.querySelector('.quiz-prompt svg.mol').outerHTML, before);
        assert.ok(!p.querySelector('.quiz-legend'));
        p.querySelector('[data-view=ball]').click();
        assert.ok(p.querySelector('.quiz-legend'));
      }
      typesSeen.add(window.Chem.quiz.types && p.querySelector('.quiz-q').textContent);
      p.querySelector('.quiz-opt').click();
      assert.ok(p.querySelector('.quiz-feedback').textContent.length > 10);
      assert.ok(!p.textContent.includes('⟦'));
      p.querySelector('.quiz-next').click();
    }
    assert.ok(typesSeen.size >= 2, 'both formula types asked');
    assert.deepEqual(errors, []);
  });
}

for (const lang of ['en-US', 'fi-FI']) {
  test(`name_to_formula only round renders text-only in ${lang}`, async () => {
    const { window, errors } = await open(lang, 5);
    const p = panel(window);
    p.querySelectorAll('input[data-topic]').forEach((cb) => {
      cb.checked = cb.dataset.topic === 'name_to_formula';
      cb.dispatchEvent(new window.Event('change'));
    });
    assert.ok(p.querySelector('tr[data-topic=name_to_formula]'), 'stats row');
    p.querySelector('.quiz-startbtn').click();
    for (let n = 0; n < 10; n++) {
      assert.equal(p.querySelectorAll('.quiz-grid .quiz-opt').length, 4);
      assert.equal(p.querySelectorAll('.quiz-prompt svg, .quiz-opt svg').length, 0, 'text only');
      p.querySelector('.quiz-opt').click();
      assert.ok(p.querySelector('.quiz-feedback'));
      assert.ok(!p.textContent.includes('⟦'));
      p.querySelector('.quiz-next').click();
    }
    assert.match(p.querySelector('.quiz-score').textContent, /\d+\/10/);
    assert.ok(!p.textContent.includes('⟦'));
    assert.deepEqual(errors, []);
  });
}
