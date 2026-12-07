import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const Chem = loadChem();
const G = Chem.gen;
const J = (o) => JSON.parse(JSON.stringify(o));
const ch = (n, o = {}) => ({ family: 'chain', n, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1, ...o });
const rg = (n, o = {}) => ch(n, { family: 'ring', ...o });
const specs = J(G.allSpecs());

function minDist(mol) {
  const bonded = new Set(mol.bonds.map((b) => Math.min(b.a, b.b) + '-' + Math.max(b.a, b.b)));
  let m = Infinity;
  for (let i = 0; i < mol.atoms.length; i++) for (let j = i + 1; j < mol.atoms.length; j++) {
    if (bonded.has(i + '-' + j)) continue;
    m = Math.min(m, Math.hypot(mol.atoms[i].x - mol.atoms[j].x, mol.atoms[i].y - mol.atoms[j].y));
  }
  return m;
}

test('allSpecs: many, unique, all valid and buildable', () => {
  assert.ok(specs.length > 200, 'count ' + specs.length);
  const ids = new Set();
  for (const s of specs) {
    assert.ok(G.validate(s).ok, JSON.stringify(s));
    const { mol } = G.build(s);
    const v = Chem.mol.validate(mol);
    assert.ok(v.ok, mol.id + ' ' + v.errors.join(';'));
    assert.match(mol.id, /^gen:/);
    assert.ok(!ids.has(mol.id), 'dup ' + mol.id);
    ids.add(mol.id);
    assert.ok(Chem.draw.svg(mol).startsWith('<svg'), mol.id);
  }
});

test('formulas of known cases', () => {
  const cases = [
    [ch(1), 'CH4'], [ch(2), 'C2H6'], [ch(3, { group: 'alcohol' }), 'C3H8O'],
    [ch(4, { group: 'ketone', groupPos: 2 }), 'C4H8O'], [ch(2, { group: 'carboxylic_acid' }), 'C2H4O2'],
    [ch(2, { group: 'aldehyde' }), 'C2H4O'], [ch(2, { group: 'ester', esterAlkylN: 2 }), 'C4H8O2'],
    [ch(3, { group: 'ester', esterAlkylN: 1 }), 'C4H8O2'], [rg(6, { unsat: 'ene' }), 'C6H10'],
    [rg(6, { group: 'alcohol' }), 'C6H12O'], [ch(3, { group: 'amine' }), 'C3H9N'],
    [ch(4, { unsat: 'yne' }), 'C4H6'], [ch(2, { unsat: 'yne' }), 'C2H2'],
  ];
  for (const [s, f] of cases) {
    assert.ok(G.validate(s).ok, JSON.stringify(s));
    assert.equal(G.build(s).mol.formula, f);
  }
});

test('invalid specs give error keys and normalize fixes them', () => {
  const bad = [
    [ch(4, { unsat: 'ene', group: 'alcohol' }), 'err.ene_with_group'],
    [ch(2, { group: 'ketone' }), 'err.ketone_n'],
    [rg(6, { group: 'aldehyde' }), 'err.ring_group'],
    [rg(6, { group: 'ester' }), 'err.ring_group'],
    [ch(11), 'err.chain_len'],
    [rg(2), 'err.ring_size'],
    [ch(5, { group: 'ketone', groupPos: 4 }), 'err.ketone_pos'],
    [ch(4, { group: 'alcohol', groupPos: 4 }), 'err.alcohol_pos'],
    [ch(4, { unsat: 'ene', unsatPos: 3 }), 'err.ene_pos'],
    [ch(3, { group: 'ester', esterAlkylN: 7 }), 'err.ester_alkyl'],
  ];
  for (const [s, key] of bad) {
    const v = G.validate(s);
    assert.ok(!v.ok && v.errors.includes(key), key + ' ' + JSON.stringify(v));
    assert.ok(Chem.data.ui[key] && Chem.data.ui[key].en && Chem.data.ui[key].fi, key);
    const n = J(G.normalize(s));
    assert.ok(n.changed.length > 0, key);
    assert.ok(G.validate(n.spec).ok, key + ' -> ' + JSON.stringify(n.spec));
  }
  const ok = ch(3);
  assert.deepEqual(J(G.normalize(ok)), { spec: ok, changed: [] });
});

test('atomRoles', () => {
  let r = J(G.build(ch(4, { group: 'alcohol', groupPos: 2 })));
  assert.equal(r.atomRoles.group.length, 1);
  assert.equal(r.mol.atoms[r.atomRoles.group[0]].el, 'O');
  assert.equal(r.atomRoles.stem.length, 4);
  assert.deepEqual(r.atomRoles.unsat, []);
  r = J(G.build(ch(4, { unsat: 'ene' })));
  assert.equal(r.atomRoles.unsat.length, 2);
  r = J(G.build(ch(2, { group: 'ester', esterAlkylN: 2 })));
  assert.equal(r.atomRoles.alkyl.length, 2);
  assert.equal(r.atomRoles.stem.length, 2);
  assert.equal(r.atomRoles.group.length, 3);
  assert.deepEqual(r.atomRoles.group.map((i) => r.mol.atoms[i].el).sort(), ['C', 'O', 'O']);
  assert.ok(r.mol.groups.some((g) => g.id === 'ester' && g.atoms.length === 3));
});

test('largest cases do not overlap', () => {
  const big = [ch(10), ch(10, { group: 'carboxylic_acid' }), ch(10, { group: 'ester', esterAlkylN: 6 }), rg(8)];
  for (const s of big) {
    const { mol } = G.build(s);
    assert.ok(minDist(mol) >= 0.6, mol.id + ' ' + minDist(mol));
  }
});

test('gen: ids may have empty name and clue; other ids may not', () => {
  const mol = J(G.build(ch(2)).mol);
  assert.ok(Chem.mol.validate(mol).ok);
  assert.ok(!Chem.mol.validate({ ...mol, id: 'x' }).ok);
});
