import { JSDOM } from 'jsdom';
import { build } from '../../tools/build.mjs';

export async function loadApp({ lang = 'en-US' } = {}) {
  const { out } = build();
  const errors = [];
  const dom = await JSDOM.fromFile(out, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'http://localhost/chem-tutor.html',
    beforeParse(window) {
      Object.defineProperty(window.navigator, 'language', { value: lang, configurable: true });
      window.addEventListener('error', (e) => errors.push(e.message));
    },
  });
  const { window } = dom;
  if (window.document.readyState !== 'complete') {
    await new Promise((r) => window.addEventListener('load', r));
  }
  return { window, Chem: window.Chem, errors, dom };
}
