import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const expected = {
  methanol: [{ C: 1, H: 4, O: 1 }, ['alcohol']],
  octane: [{ C: 8, H: 18 }, []],
  carbon_dioxide: [{ C: 1, O: 2 }, []],
  hydrogen_chloride: [{ H: 1, Cl: 1 }, []],
  phosphoric_acid: [{ H: 3, O: 4, P: 1 }, []],
  tnt: [{ C: 7, H: 5, N: 3, O: 6 }, ['aromatic']],
};
const J = x => JSON.parse(JSON.stringify(x));

test('batch D molecules present, valid, counts and groups', () => {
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

test('batch D renders in all styles', () => {
  const Chem = loadChem();
  for (const id of Object.keys(expected)) {
    const m = Chem.data.molecules.find(x => x.id === id);
    assert.doesNotThrow(() => Chem.draw.svg(m), id);
    assert.doesNotThrow(() => Chem.draw.svg(m, { explicit: true }), id);
    assert.doesNotThrow(() => Chem.draw.svg(m, { style: 'ball' }), id);
  }
});

test('batch A formulaDisplay applied', () => {
  const Chem = loadChem();
  const m = Chem.data.molecules.find(x => x.id === 'acetic_acid');
  assert.equal(Chem.mol.formulaDisplay(m), 'CH3COOH');
});
