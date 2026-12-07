import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, sourceFiles, styleFiles, read } from './files.mjs';

export function build() {
  let html = read('src/index.template.html');
  const css = styleFiles().map((f) => `/* ---- ${f} ---- */\n${read(f)}`).join('\n');
  const parts = sourceFiles().map((f) => {
    const code = read(f);
    try {
      new Function(code);
    } catch (e) {
      throw new Error(`Syntax error in ${f}: ${e.message}`);
    }
    if (/<\/script/i.test(code)) throw new Error(`</script> found in ${f}`);
    return `/* ---- ${f} ---- */\n${code}`;
  });
  html = html
    .replace('<!--STYLES-->', () => `<style>\n${css}\n</style>`)
    .replace('<!--SCRIPTS-->', () => `<script>\n${parts.join('\n')}\n</script>`);
  const out = path.join(ROOT, 'dist', 'chem-tutor.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let same = false;
  try { same = fs.readFileSync(out, 'utf8') === html; } catch (e) { same = false; }
  if (!same) {
    const tmp = `${out}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, html);
    fs.renameSync(tmp, out);
  }
  return { out, size: Buffer.byteLength(html), html };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { out, size } = build();
    console.log(`Built ${path.relative(ROOT, out)} (${(size / 1024).toFixed(1)} KB)`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
