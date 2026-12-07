import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const expected = {
  aspirin: ['aromatic', 'ester', 'carboxylic_acid'],
  paracetamol: ['aromatic', 'amide', 'phenol'],
  ibuprofen: ['aromatic', 'carboxylic_acid'],
  caffeine: ['amide'],
  nicotine: ['amine'],
  vanillin: ['aromatic', 'aldehyde', 'ether', 'phenol'],
  glucose: ['alcohol', 'ether'],
  citric_acid: ['carboxylic_acid', 'alcohol'],
  menthol: ['alcohol'],
  phenol: ['aromatic', 'phenol'],
};

test('batch B molecules present, valid, with expected groups', () => {
  const Chem = loadChem();
  const byId = new Map(Chem.data.molecules.map(m => [m.id, m]));
  for (const [id, groups] of Object.entries(expected)) {
    const m = byId.get(id);
    assert.ok(m, 'missing ' + id);
    const v = Chem.mol.validate(m);
    assert.ok(v.ok, id + ': ' + JSON.stringify(v.errors));
    const got = new Set(m.groups.map(g => g.id));
    for (const g of groups) assert.ok(got.has(g), id + ' lacks ' + g);
  }
  const count = (id, g) => byId.get(id).groups.filter(x => x.id === g).length;
  assert.ok(count('glucose', 'alcohol') >= 4);
  assert.equal(count('citric_acid', 'carboxylic_acid'), 3);
});
