import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadChem } from './helpers/load.mjs';

const seedIds = [...fs.readFileSync(new URL('../spec/08-glossary.md', import.meta.url), 'utf8')
  .matchAll(/^\| ([a-z_]+) \| [^|]+ \| [^|]+ \|$/gm)].map((m) => m[1]).filter((id) => id !== 'id' && id !== 'group');

test('all seed terms present with en, fi, defs', () => {
  const C = loadChem();
  assert.ok(seedIds.length >= 55);
  const extra = ['methyl', 'ethyl', 'solvent', 'carbon', 'hydrogen', 'oxygen', 'nitrogen', 'chain', 'ring', 'substituent'];
  for (const id of [...seedIds, ...extra]) {
    const t = C.data.terms[id];
    assert.ok(t, 'missing ' + id);
    assert.ok(t.en && t.fi, id);
    assert.ok(t.def.en && t.def.fi, id);
    assert.ok(t.def.en.length <= 140 && t.def.fi.length <= 140, 'def too long ' + id);
    if (id !== 'covalent_bond') assert.ok(!t.wikiEn && !t.wikiFi, id);
  }
});

test('wiki urls', () => {
  const C = loadChem({ language: 'fi' });
  assert.equal(C.terms.url('covalent_bond'), 'https://fi.wikipedia.org/wiki/Kovalenttinen_sidos');
  assert.match(C.terms.url('alkane'), /^https:\/\/fi\.wikipedia\.org\/wiki\/Special:Search\?search=.*&go=Go$/);
});

test('base ui strings differ between fi and en', () => {
  const en = loadChem(), fi = loadChem({ language: 'fi' });
  assert.equal(en.t('tab.basics'), 'Basics');
  assert.equal(fi.t('tab.basics'), 'Perusteet');
  assert.equal(en.t('app.title'), 'Chem Tutor');
});
