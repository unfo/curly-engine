import { loadChem } from '../test/helpers/load.mjs';

const Chem = loadChem();
let bad = 0;
const fail = (msg) => { bad++; console.error(msg); };

const seen = new Set();
for (const m of Chem.data.molecules) {
  if (seen.has(m.id)) fail(`${m.id}: duplicate id`);
  seen.add(m.id);
  const r = Chem.mol.validate(m);
  if (!r.ok) fail(`${m.id}: ${r.errors.join('; ')}`);
}
for (const [id, g] of Object.entries(Chem.data.groups)) {
  if (!Chem.data.terms[g.term]) fail(`group ${id}: term '${g.term}' not in Chem.data.terms`);
  if (Chem.data.molecules.length && !Chem.mol.byId(g.example)) fail(`group ${id}: example '${g.example}' not in library`);
}
const deckIds = new Set();
for (const d of Chem.data.saltDeck || []) {
  if (deckIds.has(d.id)) fail(`${d.id}: duplicate deck id`);
  deckIds.add(d.id);
  for (const e of Chem.mol.deckErrors(d)) fail(e);
}
console.log(`${Chem.data.molecules.length} molecules, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
