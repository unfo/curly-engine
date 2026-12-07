import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const C = loadChem();
const ids = ['alcohol', 'phenol', 'ether', 'aldehyde', 'ketone', 'carboxylic_acid', 'ester', 'amine', 'amide', 'alkene', 'alkyne', 'aromatic'];

test('12 groups with complete data', () => {
  assert.deepEqual(Object.keys(C.data.groups).sort(), [...ids].sort());
  for (const id of ids) {
    const g = C.data.groups[id];
    assert.ok(C.data.terms[g.term], 'term ' + id);
    for (const l of ['en', 'fi']) {
      assert.ok(g.suffix[l] && g.look[l], id + l);
      assert.ok(g.look[l].length <= 100, 'look too long ' + id + l);
    }
    assert.equal(g.color, '--g-' + id);
    assert.ok(['acidic', 'basic', 'neutral'].includes(g.acidBase));
    assert.ok(g.example);
  }
});
