import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const Chem = loadChem();
const deck = Chem.data.saltDeck;

test('deck has the 10 entries with unique ids', () => {
  assert.equal(deck.length, 10);
  assert.equal(new Set(deck.map((d) => d.id)).size, 10);
  assert.equal(deck.filter((d) => d.network).length, 1);
});

test('every entry has both languages, counts match ions, net charge zero', () => {
  deck.forEach((d) => assert.equal(Chem.mol.deckErrors(d).length, 0, d.id + Chem.mol.deckErrors(d)));
});

test('deckErrors catches bad entries', () => {
  const bad = JSON.parse(JSON.stringify(deck[0]));
  bad.formula = 'NaCl2';
  assert.ok(Chem.mol.deckErrors(bad).length);
  const bad2 = JSON.parse(JSON.stringify(deck[0]));
  bad2.ions[0].charge = '2+';
  assert.ok(Chem.mol.deckErrors(bad2).length);
  const bad3 = JSON.parse(JSON.stringify(deck[0]));
  delete bad3.clue.fi;
  assert.ok(Chem.mol.deckErrors(bad3).length);
});

test('ionHtml and ionsText', () => {
  assert.equal(Chem.mol.ionHtml('HCO3-'), 'HCO<sub>3</sub><sup>−</sup>');
  assert.equal(Chem.mol.ionHtml({ sym: 'SO4', charge: '2-' }), 'SO<sub>4</sub><sup>2−</sup>');
  assert.equal(Chem.mol.ionHtml('SO4^2-'), 'SO<sub>4</sub><sup>2−</sup>');
  assert.equal(Chem.mol.ionHtml({ sym: 'Na', charge: '+' }), 'Na<sup>+</sup>');
  assert.equal(Chem.mol.ionsText(deck[0]), 'Na⁺ + Cl⁻');
  assert.equal(Chem.mol.ionsText(deck.find((d) => d.id === 'milk_of_magnesia')), 'Mg²⁺ + 2 OH⁻');
});
