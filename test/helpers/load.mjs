import vm from 'node:vm';
import { sourceFiles, read } from '../../tools/files.mjs';

export function loadChem() {
  const store = {};
  const localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  const document = { documentElement: {}, readyState: 'loading', addEventListener() {} };
  const window = { localStorage, addEventListener() {}, location: { hash: '' } };
  const ctx = {
    document, window, localStorage,
    navigator: { language: 'en-US' },
    console,
  };
  window.document = document;
  vm.createContext(ctx);
  const code = sourceFiles().map((f) => `/* ---- ${f} ---- */\n${read(f)}`).join('\n');
  vm.runInContext(`${code}\n;this.__Chem = Chem;`, ctx, { filename: 'chem-tutor.js' });
  return ctx.__Chem;
}
