import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const expected = {
  water: [], ammonia: [], methane: [], ethane: [], propane: [], butane: [], isobutane: [],
  hexane: [], cyclohexane: [], ethanol: ['alcohol'], dimethyl_ether: ['ether'],
  diethyl_ether: ['ether'], acetaldehyde: ['aldehyde'], acetone: ['ketone'],
  acetic_acid: ['carboxylic_acid'], ethyl_acetate: ['ester'], methylamine: ['amine'],
  acetamide: ['amide'], ethene: ['alkene'], ethyne: ['alkyne'], benzene: ['aromatic'],
};

test('batch A molecules present, valid, with expected groups', () => {
  const Chem = loadChem();
  const byId = new Map(Chem.data.molecules.map(m => [m.id, m]));
  assert.equal(Object.keys(expected).length, 21);
  for (const [id, groups] of Object.entries(expected)) {
    const m = byId.get(id);
    assert.ok(m, 'missing ' + id);
    const v = Chem.mol.validate(m);
    assert.ok(v.ok, id + ': ' + JSON.stringify(v.errors));
    const got = [...new Set(m.groups.map(g => g.id))].sort();
    assert.deepEqual(JSON.parse(JSON.stringify(got)), [...groups].sort(), id);
  }
});
