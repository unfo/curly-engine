// Dev tool: screenshots of every tab (EN/FI x light/dark). Needs playwright + chromium (not a project dependency).
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = pathToFileURL(path.join(root, 'dist', 'chem-tutor.html')).href;
const outDir = path.join(root, 'docs', 'screens');
fs.mkdirSync(outDir, { recursive: true });
const tabs = ['basics', 'naming', 'groups', 'molecules', 'quiz', 'sandbox'];

const browser = await chromium.launch();
for (const lang of ['en', 'fi']) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ colorScheme: theme, locale: lang === 'fi' ? 'fi-FI' : 'en-US', viewport: { width: 1000, height: 800 } });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(url);
    for (const t of tabs) {
      await page.click(`[data-tab=${t}]`);
      await page.screenshot({ path: path.join(outDir, `${t}-${lang}-${theme}.png`), fullPage: false });
    }
    if (errs.length) console.error(lang, theme, errs);
    await ctx.close();
  }
}
await browser.close();
