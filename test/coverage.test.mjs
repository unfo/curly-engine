// Convention: keys built dynamically (template strings) are exempt from the scan;
// declare them in a comment `// i18n-keys: a.b, c.d` which this scan also reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadChem } from './helpers/load.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'src');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
  });
}

const uiKeys = new Set();
const termIds = new Set();
for (const f of walk(root)) {
  const s = fs.readFileSync(f, 'utf8');
  let m;
  for (const re of [/Chem\.t\(\s*'([^']+)'(?!\s*\+)/g, /Chem\.t\(\s*"([^"]+)"(?!\s*\+)/g, /labelKey\s*:\s*'([^']+)'(?!\s*\+)/g, /labelKey\s*:\s*"([^"]+)"(?!\s*\+)/g]) {
    while ((m = re.exec(s))) uiKeys.add(m[1]);
  }
  const t = /\{\{t:([\w.-]+)(?:\|[a-z]+)?\}\}/g;
  while ((m = t.exec(s))) termIds.add(m[1]);
  const d = /\/\/\s*i18n-keys:\s*(.+)/g;
  while ((m = d.exec(s))) m[1].split(',').map((x) => x.trim()).filter(Boolean).forEach((k) => uiKeys.add(k));
}

const C = loadChem();

test('every used ui key exists', () => {
  const missing = [...uiKeys].filter((k) => !C.data.ui[k]);
  assert.deepEqual(missing, []);
});

test('every used term id exists', () => {
  const missing = [...termIds].filter((k) => !C.data.terms[k]);
  assert.deepEqual(missing, []);
});

test('ui entries and terms have non-empty en and fi', () => {
  const bad = [];
  for (const [k, v] of Object.entries(C.data.ui)) if (!v.en || !v.fi) bad.push('ui:' + k);
  for (const [k, v] of Object.entries(C.data.terms)) if (!v.en || !v.fi) bad.push('term:' + k);
  assert.deepEqual(bad, []);
});

test('global: group terms/examples resolve, molecules bilingual', () => {
  const bad = [];
  const ids = new Set(C.data.molecules.map((m) => m.id));
  for (const [id, g] of Object.entries(C.data.groups)) {
    if (!C.data.terms[g.term]) bad.push('group term ' + id);
    if (!ids.has(g.example)) bad.push('group example ' + id);
    for (const f of ['look']) if (!g[f] || !g[f].en || !g[f].fi) bad.push('group ' + f + ' ' + id);
  }
  for (const m of C.data.molecules) {
    if (!m.name || !m.name.en || !m.name.fi) bad.push('name ' + m.id);
    if (!m.clue || !m.clue.en || !m.clue.fi) bad.push('clue ' + m.id);
  }
  assert.deepEqual(bad, []);
});
