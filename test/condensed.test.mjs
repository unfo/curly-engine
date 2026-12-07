import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const Chem = loadChem();
const spec = (o) => Chem.gen.normalize(o);
const cond = (o) => Chem.gen.build(spec(o)).mol.formulaDisplay;

test('every generated acyclic molecule: condensed matches formula counts', () => {
  for (const s of Chem.gen.allSpecs()) {
    const { mol } = Chem.gen.build(s);
    const c = Chem.mol.condensed(mol);
    if (!c) continue;
    const m = JSON.parse(JSON.stringify(mol));
    m.formulaDisplay = c;
    const r = Chem.mol.validate(m);
    assert.ok(r.ok, `${mol.id} ${c}: ${r.errors}`);
  }
});

test('known condensed forms', () => {
  const by = (id) => Chem.data.molecules.find((m) => m.id === id);
  assert.equal(Chem.mol.condensed(by('ethanol')), 'CH3CH2OH');
  assert.equal(Chem.mol.condensed(by('acetic_acid')), 'CH3COOH');
  assert.equal(Chem.mol.condensed(by('acetone')), 'CH3COCH3');
  assert.equal(Chem.mol.condensed(by('ethyl_acetate')), 'CH3COOCH2CH3');
  assert.equal(Chem.mol.condensed(by('isobutane')), 'CH3CH(CH3)CH3');
});

test('formulaBoth shows both', () => {
  const m = Chem.data.molecules.find((x) => x.id === 'acetic_acid');
  assert.match(Chem.mol.formulaBoth(m), /CH<sub>3<\/sub>COOH \(C<sub>2<\/sub>H<sub>4<\/sub>O<sub>2<\/sub>\)/);
});
