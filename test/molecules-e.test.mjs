import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const expected = {
  chloroform: [{ C: 1, H: 1, Cl: 3 }, []],
  dichloromethane: [{ C: 1, H: 2, Cl: 2 }, []],
  carbon_tetrachloride: [{ C: 1, Cl: 4 }, []],
  hydrogen_peroxide: [{ H: 2, O: 2 }, []],
  hydrogen_sulfide: [{ H: 2, S: 1 }, []],
  hydrogen_cyanide: [{ C: 1, H: 1, N: 1 }, []],
  formic_acid: [{ C: 1, H: 2, O: 2 }, ['carboxylic_acid']],
  sulfuric_acid: [{ H: 2, O: 4, S: 1 }, []],
  naphthalene: [{ C: 10, H: 8 }, []],
};
const J = x => JSON.parse(JSON.stringify(x));

test('batch E molecules present, valid, counts and groups', () => {
  const Chem = loadChem();
  const byId = new Map(Chem.data.molecules.map(m => [m.id, m]));
  for (const [id, [counts, groups]] of Object.entries(expected)) {
    const m = byId.get(id);
    assert.ok(m, 'missing ' + id);
    const v = Chem.mol.validate(m);
    assert.ok(v.ok, id + ': ' + JSON.stringify(v.errors));
    assert.ok(m.formulaDisplay, id + ' formulaDisplay');
    assert.deepEqual(J(Chem.mol.counts(m)), counts, id);
    assert.deepEqual(J([...new Set(m.groups.map(g => g.id))].sort()), groups, id);
  }
});

test('batch E renders in all styles', () => {
  const Chem = loadChem();
  for (const id of Object.keys(expected)) {
    const m = Chem.data.molecules.find(x => x.id === id);
    assert.doesNotThrow(() => Chem.draw.svg(m), id);
    assert.doesNotThrow(() => Chem.draw.svg(m, { explicit: true }), id);
    assert.doesNotThrow(() => Chem.draw.svg(m, { style: 'ball' }), id);
  }
});
