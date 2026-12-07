import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadChem } from './helpers/load.mjs';

const expected = {
  amphetamine: ['aromatic', 'amine'],
  morphine: ['aromatic', 'phenol', 'alcohol', 'ether', 'alkene', 'amine'],
  thc: ['aromatic', 'phenol', 'ether', 'alkene'],
  cocaine: ['aromatic', 'ester', 'amine'],
};

test('batch C molecules present, valid, with expected groups and neutral note', () => {
  const Chem = loadChem();
  const byId = new Map(Chem.data.molecules.map(m => [m.id, m]));
  const ui = Chem.data.ui['common.controlled_note'];
  for (const [id, groups] of Object.entries(expected)) {
    const m = byId.get(id);
    assert.ok(m, 'missing ' + id);
    const v = Chem.mol.validate(m);
    assert.ok(v.ok, id + ': ' + JSON.stringify(v.errors));
    assert.deepEqual(Array.from(m.category), ['controlled']);
    for (const l of ['en', 'fi']) {
      assert.ok(m.note[l] && m.note[l].length > 0, id + ' note ' + l);
      assert.equal(m.note[l], ui[l], id + ' note must equal UI string ' + l);
    }
    const got = new Set(m.groups.map(g => g.id));
    for (const g of groups) assert.ok(got.has(g), id + ' lacks ' + g);
  }
  assert.equal(byId.get('cocaine').groups.filter(g => g.id === 'ester').length, 2);
});

test('batch C content avoids forbidden words', () => {
  const Chem = loadChem();
  const re = /synthes|dose|dosage|\bbuy|\bhigh\b|recreational|illegal/i;
  for (const id of Object.keys(expected)) {
    const m = Chem.data.molecules.find(x => x.id === id);
    assert.ok(!re.test(JSON.stringify([m.name, m.iupac, m.clue, m.note])), id);
  }
  assert.ok(!re.test(readFileSync(new URL('../tools/roster/c.json', import.meta.url), 'utf8')));
});
