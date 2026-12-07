import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

function setup() {
  const C = loadChem();
  C.data.terms.cov = { en: 'covalent bond', fi: 'kovalenttinen sidos', wikiEn: 'Covalent bond', wikiFi: 'Kovalenttinen sidos' };
  C.data.terms.alk = { en: 'alkane', fi: 'alkaani' };
  C.data.terms.aa = { en: 'a b', fi: 'ääni valo' };
  return C;
}

test('label pair order per language', () => {
  const C = setup();
  assert.equal(C.terms.label('cov'), 'covalent bond (kovalenttinen sidos)');
  assert.equal(C.terms.label('cov', { pair: false }), 'covalent bond');
  C.i18n.setLang('fi');
  assert.equal(C.terms.label('cov'), 'kovalenttinen sidos (covalent bond)');
});

test('url: explicit wiki title vs fallback search', () => {
  const C = setup();
  assert.equal(C.terms.url('cov'), 'https://en.wikipedia.org/wiki/Covalent_bond');
  assert.equal(C.terms.url('alk'), 'https://en.wikipedia.org/wiki/Special:Search?search=alkane&go=Go');
  C.i18n.setLang('fi');
  assert.equal(C.terms.url('cov'), 'https://fi.wikipedia.org/wiki/Kovalenttinen_sidos');
  assert.equal(C.terms.url('aa'), 'https://fi.wikipedia.org/wiki/Special:Search?search=%C3%A4%C3%A4ni%20valo&go=Go');
});

test('html structure', () => {
  const C = setup();
  const h = C.terms.html('cov');
  assert.match(h, /class="term" data-term="cov"/);
  assert.match(h, /term-alt">\(kovalenttinen sidos\)/);
  assert.match(h, /rel="noopener noreferrer"/);
  assert.doesNotMatch(C.terms.html('cov', { pair: false }), /term-alt/);
});

test('markup tokens and escaping', () => {
  const C = setup();
  assert.equal(C.markup('<script>x</script>'), '&lt;script&gt;x&lt;/script&gt;');
  assert.equal(C.markup('**b** `c<d`'), '<strong>b</strong> <code>c&lt;d</code>');
  assert.match(C.markup('{{t:cov}}'), /data-term="cov"/);
  assert.doesNotMatch(C.markup('{{t:cov|nopair}}'), /term-alt/);
  assert.equal(C.markup('x {{t:cov|plain}} <'), 'x covalent bond &lt;');
});

test('unknown term renders marker and warns', () => {
  const C = setup();
  const warns = [];
  const orig = console.warn;
  console.warn = (...a) => warns.push(a.join(' '));
  try { assert.equal(C.markup('{{t:zzz}}'), '⟦zzz⟧'); } finally { console.warn = orig; }
  assert.equal(warns.length, 1);
});
