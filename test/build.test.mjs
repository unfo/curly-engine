import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build } from '../tools/build.mjs';
import { sourceFiles, read, ROOT } from '../tools/files.mjs';

test('build succeeds and writes dist', () => {
  const { out, size } = build();
  assert.ok(fs.existsSync(out));
  assert.ok(size > 1000);
});

test('no external URLs in template, no network calls in JS', () => {
  const tpl = read('src/index.template.html');
  assert.doesNotMatch(tpl, /(src|href)="http/);
  for (const f of sourceFiles()) {
    const code = read(f);
    assert.doesNotMatch(code, /\bfetch\(/, f);
    assert.doesNotMatch(code, /XMLHttpRequest/, f);
  }
});

test('source files are small', () => {
  for (const f of sourceFiles()) {
    assert.ok(fs.readFileSync(`${ROOT}/${f}`, 'utf8').split('\n').length <= 600, f);
  }
});
