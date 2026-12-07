import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function list(dir, test) {
  const d = path.join(ROOT, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter(test).sort().map((f) => path.join(dir, f));
}

function num(f) {
  const m = /^(\d+)-/.exec(path.basename(f));
  return m ? parseInt(m[1], 10) : -1;
}

/** Ordered list of JS source files (relative paths): core 00-29, data, features 30-89, boot 90+. */
export function sourceFiles() {
  const js = list('src/js', (f) => f.endsWith('.js'));
  const data = list('src/data', (f) => f.endsWith('.js'));
  return [
    ...js.filter((f) => num(f) >= 0 && num(f) <= 29),
    ...data,
    ...js.filter((f) => num(f) >= 30 && num(f) <= 89),
    ...js.filter((f) => num(f) >= 90),
  ];
}

export function styleFiles() {
  return list('src/styles', (f) => f.endsWith('.css'));
}

export function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
