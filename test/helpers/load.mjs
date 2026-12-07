import vm from 'node:vm';
import { sourceFiles, read } from '../../tools/files.mjs';

export function loadChem(opts = {}) {
  const store = {};
  const localStorage = opts.localStorage || {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  const document = { documentElement: {}, readyState: 'loading', addEventListener() {} };
  const window = { localStorage, addEventListener() {}, location: { hash: '' } };
  const ctx = {
    document, window, localStorage,
    navigator: { language: opts.language || 'en-US' },
    console,
  };
  window.document = document;
  if (opts.localStorage) window.localStorage = opts.localStorage;
  vm.createContext(ctx);
  const code = sourceFiles().map((f) => `/* ---- ${f} ---- */\n${read(f)}`).join('\n');
  vm.runInContext(`${code}\n;this.__Chem = Chem;`, ctx, { filename: 'chem-tutor.js' });
  ctx.__Chem.__store = store;
  ctx.__Chem.__document = document;
  return ctx.__Chem;
}
