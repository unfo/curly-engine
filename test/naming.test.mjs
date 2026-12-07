import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const Chem = loadChem();
const N = Chem.naming;
const J = (o) => JSON.parse(JSON.stringify(o));
const ch = (n, o = {}) => ({ family: 'chain', n, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1, ...o });
const rg = (n, o = {}) => ch(n, { family: 'ring', ...o });
const al = (n, o = {}) => ch(n, { group: 'alcohol', ...o });

const TABLE = [
  [ch(1), 'methane', 'metaani'], [ch(2), 'ethane', 'etaani'], [ch(3), 'propane', 'propaani'],
  [ch(6), 'hexane', 'heksaani'], [ch(10), 'decane', 'dekaani'],
  [ch(2, { unsat: 'ene' }), 'ethene', 'eteeni'],
  [ch(4, { unsat: 'ene', unsatPos: 1 }), 'but-1-ene', 'but-1-eeni'],
  [ch(4, { unsat: 'ene', unsatPos: 2 }), 'but-2-ene', 'but-2-eeni'],
  [ch(3, { unsat: 'yne' }), 'propyne', 'propyyni'],
  [ch(5, { unsat: 'yne', unsatPos: 2 }), 'pent-2-yne', 'pent-2-yyni'],
  [rg(6), 'cyclohexane', 'sykloheksaani'], [rg(6, { unsat: 'ene' }), 'cyclohexene', 'syklohekseeni'],
  [rg(3), 'cyclopropane', 'syklopropaani'], [rg(8), 'cyclooctane', 'syklo-oktaani'],
  [al(1), 'methanol', 'metanoli'], [al(2), 'ethanol', 'etanoli'],
  [al(3, { groupPos: 1 }), 'propan-1-ol', 'propan-1-oli'], [al(4, { groupPos: 2 }), 'butan-2-ol', 'butan-2-oli'],
  [rg(6, { group: 'alcohol' }), 'cyclohexanol', 'sykloheksanoli'],
  [ch(3, { group: 'amine', groupPos: 1 }), 'propan-1-amine', 'propan-1-amiini'],
  [ch(2, { group: 'amine' }), 'ethanamine', 'etanamiini'],
  [ch(2, { group: 'aldehyde' }), 'ethanal', 'etanaali'],
  [ch(3, { group: 'ketone', groupPos: 2 }), 'propanone', 'propanoni'],
  [ch(4, { group: 'ketone', groupPos: 2 }), 'butan-2-one', 'butan-2-oni'],
  [rg(6, { group: 'ketone', groupPos: 2 }), 'cyclohexanone', 'sykloheksanoni'],
  [ch(2, { group: 'carboxylic_acid' }), 'ethanoic acid', 'etaanihappo'],
  [ch(4, { group: 'carboxylic_acid' }), 'butanoic acid', 'butaanihappo'],
  [ch(2, { group: 'ester', esterAlkylN: 2 }), 'ethyl ethanoate', 'etyylietanoaatti'],
  [ch(3, { group: 'ester', esterAlkylN: 1 }), 'methyl propanoate', 'metyylipropanoaatti']
];

test('spec 04 name table (EN and FI)', () => {
  for (const [spec, en, fi] of TABLE) {
    const r = N.name(spec);
    assert.ok(r.ok, JSON.stringify(spec));
    assert.equal(r.en.full, en);
    assert.equal(r.fi.full, fi);
  }
  assert.equal(N.name(al(4, { groupPos: 2 })).fi.full, 'butan-2-oli');
});

test('trivial names', () => {
  const T = (s) => J(N.name(s).trivial);
  assert.deepEqual(T(ch(2, { unsat: 'ene' })), { en: 'ethylene', fi: null });
  assert.deepEqual(T(ch(2, { unsat: 'yne' })), { en: 'acetylene', fi: 'asetyleeni' });
  assert.deepEqual(T(ch(3, { group: 'ketone', groupPos: 2 })), { en: 'acetone', fi: 'asetoni' });
  assert.deepEqual(T(ch(2, { group: 'carboxylic_acid' })), { en: 'acetic acid', fi: 'etikkahappo' });
  assert.deepEqual(T(ch(1, { group: 'carboxylic_acid' })), { en: 'formic acid', fi: 'muurahaishappo' });
  assert.deepEqual(T(ch(2, { group: 'aldehyde' })), { en: 'acetaldehyde', fi: 'asetaldehydi' });
  assert.deepEqual(T(ch(1, { group: 'aldehyde' })), { en: 'formaldehyde', fi: 'formaldehydi' });
  assert.deepEqual(T(ch(2, { group: 'ester', esterAlkylN: 2 })), { en: 'ethyl acetate', fi: 'etyyliasetaatti' });
  assert.deepEqual(T(ch(2, { group: 'ester', esterAlkylN: 1 })), { en: 'methyl acetate', fi: 'metyyliasetaatti' });
  assert.equal(N.name(ch(4)).trivial, null);
});

test('parts concatenate to full; explain non-empty for all parts', () => {
  const kinds = new Set();
  for (const s of J(Chem.gen.allSpecs())) {
    const r = N.name(s);
    assert.ok(r.ok, JSON.stringify(s));
    for (const L of ['en', 'fi']) {
      assert.equal(r[L].parts.map((p) => p.text).join(''), r[L].full);
      for (const p of r[L].parts) {
        kinds.add(p.kind);
        const e = r.explain(p);
        assert.ok(e.en && e.fi && !/⟦/.test(e.en + e.fi), p.kind);
      }
    }
  }
  for (const k of ['ring', 'stem', 'saturation', 'locant', 'group', 'alkyl', 'connector']) assert.ok(kinds.has(k), k);
  const e = N.name(ch(4)).explain({ text: 'but', kind: 'stem', n: 4 });
  assert.match(e.en, /4 carbons/);
  assert.match(e.fi, /4 hiiltä/);
  const g = N.name(al(4, { groupPos: 2 })).explain({ text: 'ol', kind: 'group', group: 'alcohol' });
  assert.match(g.en, /alcohol/);
  for (const k of ['ring', 'stem', 'saturation', 'locant', 'group', 'alkyl', 'connector']) {
    assert.ok(Chem.data.ui['naming.kind.' + k], k);
  }
});

test('connector kind appears for esters; ring/alkyl kinds exist', () => {
  const r = N.name(ch(2, { group: 'ester', esterAlkylN: 2 }));
  assert.deepEqual(J(r.en.parts.map((p) => p.kind)), ['alkyl', 'connector', 'stem', 'saturation', 'group']);
  assert.equal(r.explain(r.en.parts[1]).en.length > 0, true);
  assert.equal(N.name(rg(6)).en.parts[0].kind, 'ring');
});

test('invalid specs return ok:false', () => {
  for (const s of [ch(2, { group: 'ketone' }), ch(11), rg(9), rg(6, { unsat: 'yne' }), ch(4, { unsat: 'ene', group: 'alcohol' }), { family: 'x' }]) {
    const r = N.name(s);
    assert.equal(r.ok, false);
    assert.ok(r.errors.length > 0);
  }
});

test('suffixFor and stemTable', () => {
  assert.deepEqual(J(N.suffixFor('alcohol')), { en: '-ol', fi: '-oli' });
  const t = J(N.stemTable());
  assert.equal(t.length, 10);
  assert.deepEqual(t[3], { n: 4, en: 'but', fi: 'but', alkylEn: 'butyl', alkylFi: 'butyyli' });
});

test('gen.build mol.name uses real names', () => {
  const { mol } = Chem.gen.build(al(4, { groupPos: 2 }));
  assert.equal(mol.name.en, 'butan-2-ol');
  assert.equal(mol.name.fi, 'butan-2-oli');
  assert.ok(Chem.mol.validate(mol).ok);
});
