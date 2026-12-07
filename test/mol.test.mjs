import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';
import * as F from './fixtures/mols.mjs';

const J = (x) => JSON.parse(JSON.stringify(x));

const C = loadChem();
const M = C.mol;

test('implicitH and formula on fixtures', () => {
  const cases = [
    [F.water, [2], 'H2O'], [F.ethanol, [3, 2, 1], 'C2H6O'], [F.aceticAcid, [3, 0, 0, 1], 'C2H4O2'],
    [F.benzene, [1, 1, 1, 1, 1, 1], 'C6H6'], [F.ethene, [2, 2], 'C2H4'], [F.methane, [4], 'CH4'],
    [F.co2, [0, 0, 0], 'CO2'], [F.hcl, [1], 'ClH'], [F.phosphoricAcid, [0, 0, 1, 1, 1], 'H3O4P'],
    [F.nitromethane, [3, 0, 0, 0], 'CH3NO2'],
  ];
  for (const [m, h, f] of cases) {
    assert.deepEqual(J(M.implicitH(m)), h, m.id);
    assert.equal(M.formula(m), f, m.id);
  }
  assert.equal(M.formulaDisplay(F.phosphoricAcid), 'H3PO4');
  assert.equal(M.formulaDisplay(F.benzene), 'C6H6');
});

test('counts, formulaHtml, rings, neighbors', () => {
  assert.deepEqual(J(M.counts(F.ethanol)), { C: 2, H: 6, O: 1 });
  assert.equal(M.formulaHtml('H3PO4'), 'H<sub>3</sub>PO<sub>4</sub>');
  const r = M.rings(F.benzene);
  assert.equal(r.length, 1);
  assert.equal(r[0].length, 6);
  assert.deepEqual(J(M.rings(F.ethanol)), []);
  assert.deepEqual(J(M.neighbors(F.ethanol)), [[1], [0, 2], [1]]);
});

test('validate passes fixtures', () => {
  for (const m of F.all) assert.deepEqual(J(M.validate(m)), { ok: true, errors: [] }, m.id);
});

test('validate failures', () => {
  const bad = (mut, re) => {
    const m = F.clone(F.ethanol);
    mut(m);
    const r = M.validate(m);
    assert.equal(r.ok, false);
    assert.match(r.errors.join('|'), re);
  };
  bad((m) => { m.formula = 'C2H6'; }, /formula/);
  bad((m) => { m.atoms.push({ i: 3, el: 'C', x: 0, y: 1 }, { i: 4, el: 'C', x: 0, y: -1 }, { i: 5, el: 'C', x: -1, y: 0 }, { i: 6, el: 'C', x: 0.5, y: -0.9 });
    m.bonds.push({ a: 1, b: 3, o: 1 }, { a: 1, b: 4, o: 1 }, { a: 1, b: 5, o: 1 }, { a: 1, b: 6, o: 1 }); }, /over-valent/);
  bad((m) => { m.atoms[2].x = 2.866; m.atoms[2].y = 0.5; }, /length/);
  bad((m) => { m.atoms.push({ i: 3, el: 'C', x: 5, y: 5 }); }, /connected/);
  bad((m) => { m.bonds.push({ a: 1, b: 0, o: 1 }); }, /duplicate/);
  bad((m) => { delete m.clue; }, /clue/);
  bad((m) => { m.groups = [{ id: 'nope', atoms: [1] }]; }, /unknown group/);
  bad((m) => { m.category = ['controlled']; }, /note/);
});

test('library accessors and group order', () => {
  assert.equal(M.byId('nothing'), null);
  assert.equal(M.all(), C.data.molecules);
  assert.deepEqual(J(M.groupsOf({ groups: [{ id: 'alkene', atoms: [] }, { id: 'ester', atoms: [] }] })), ['ester', 'alkene']);
  assert.equal(M.CATEGORIES.length, 6);
});
