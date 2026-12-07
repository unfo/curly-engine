import { loadChem } from '../test/helpers/load.mjs';

const Chem = loadChem();
if (!(Chem.mol && Chem.mol.validate)) {
  console.log('validator not available yet');
  process.exit(0);
}
let bad = 0;
for (const m of Chem.data.molecules) {
  const errs = Chem.mol.validate(m) || [];
  if (errs.length) {
    bad++;
    console.error(`${m.id}: ${errs.join('; ')}`);
  }
}
console.log(`${Chem.data.molecules.length} molecules, ${bad} invalid`);
process.exit(bad ? 1 : 0);
