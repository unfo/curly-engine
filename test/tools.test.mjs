import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadChem } from './helpers/load.mjs';
import { ROOT } from '../tools/files.mjs';

const hasRdkit = (() => {
  const r = spawnSync('python3', ['-c', 'import rdkit']);
  return !r.error && r.status === 0;
})();

test('smiles2mol converts the test roster', { skip: hasRdkit ? false : 'python3/rdkit missing' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's2m-'));
  const out = path.join(dir, 'out.js');
  const r = spawnSync('python3', [path.join(ROOT, 'tools/smiles2mol.py'), path.join(ROOT, 'tools/roster/_test.json'), out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const Chem = loadChem();
  const before = Chem.data.molecules.length;
  new Function('Chem', fs.readFileSync(out, 'utf8'))(Chem);
  const mols = Chem.data.molecules.slice(before);
  assert.equal(mols.length, 2);
  const formulas = { ethanol: 'C2H6O', aspirin: 'C9H8O4' };
  for (const m of mols) {
    const v = Chem.mol.validate(m);
    assert.ok(v.ok, `${m.id}: ${v.errors.join('; ')}`);
    assert.equal(m.formula, formulas[m.id]);
  }
  const asp = mols.find((m) => m.id === 'aspirin');
  const ids = new Set(asp.groups.map((g) => g.id));
  for (const g of ['aromatic', 'ester', 'carboxylic_acid']) assert.ok(ids.has(g), g);
  fs.rmSync(dir, { recursive: true, force: true });
});
