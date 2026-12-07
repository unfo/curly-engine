// Usage: node tools/render-svg.mjs <moleculeId|fixtureName> [--explicit] [--ball] [--highlight=ester] > out.svg
import { loadChem } from '../test/helpers/load.mjs';
import * as fx from '../test/fixtures/mols.mjs';

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith('--'));
if (!name) { console.error('usage: render-svg.mjs <id|fixture> [--explicit] [--ball] [--highlight=id]'); process.exit(1); }
const Chem = loadChem();
let mol = Chem.mol.byId(name);
if (!mol && fx[name] && name !== 'all') mol = fx[name];
if (!mol) { console.error('unknown molecule: ' + name); process.exit(1); }
const opts = { explicit: args.includes('--explicit') };
if (args.includes('--ball')) opts.style = 'ball';
const hl = args.find((a) => a.startsWith('--highlight='));
if (hl) opts.highlight = hl.slice(12);
process.stdout.write(Chem.draw.svg(JSON.parse(JSON.stringify(mol)), opts) + '\n');
