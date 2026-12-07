import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';
import * as fx from './fixtures/mols.mjs';

const Chem = loadChem();
const svg = (m, o) => Chem.draw.svg(fx.clone(m), Object.assign({ explicit: false }, o));
const count = (s, re) => (s.match(re) || []).length;
const plain = (s) => s.replace(/<title>.*?<\/title>/, '').replace(/<[^>]+>/g, '');
const bonds = (s) => [...s.matchAll(/<g class="bond"[^>]*data-a="(\w+)" data-b="(\w+)" data-o="(\d)"[^>]*>(.*?)<\/g>/g)]
  .map((m) => ({ a: m[1], b: m[2], o: +m[3], lines: [...m[4].matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g)].map((l) => l.slice(1).map(Number)) }));
const vb = (s) => /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s).slice(1).map(Number);

test('all fixtures render in every mode', () => {
  for (const m of fx.all) {
    for (const o of [{}, { explicit: true }, { style: 'ball' }]) {
      const s = svg(m, o);
      assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'));
      assert.match(s, /viewBox="0 0 [\d.]+ [\d.]+"/);
      assert.match(s, /role="img"/);
      assert.match(s, /<title>/);
      assert.ok(!/NaN|undefined/.test(s), m.id);
    }
  }
});

test('responsive svg attributes', () => {
  const s = svg(fx.ethanol);
  assert.match(s, /width="100%"/);
  assert.match(s, /style="max-width:[\d.]+px"/);
  assert.ok(!/ height=/.test(s));
  assert.match(s, /<title>ethanol<\/title>/);
  assert.match(svg(fx.ethanol, { title: 'x<y' }), /<title>x&lt;y<\/title>/);
});

test('ethanol default: OH label, no carbon labels, no H atoms', () => {
  const s = svg(fx.ethanol);
  assert.ok(/OH|HO/.test(plain(s)));
  assert.ok(!s.includes('>C<'));
  assert.equal(count(s, /class="hatom"/g), 0);
  assert.equal(count(s, /<g class="bond"/g), 2);
});

test('ethanol explicit: 2 C labels, 6 H atoms, viewBox grows', () => {
  const e = svg(fx.ethanol, { explicit: true });
  assert.equal(count(e, />C<\/text>/g), 2);
  assert.equal(count(e, /class="hatom"/g), 6);
  const [w0, h0] = vb(svg(fx.ethanol));
  const [w1, h1] = vb(e);
  assert.ok(w1 * h1 > w0 * h0);
});

test('acetic acid: OH label and symmetric C=O double bond', () => {
  const s = svg(fx.aceticAcid);
  assert.ok(/OH|HO/.test(plain(s)));
  const dbl = bonds(s).find((b) => b.o === 2);
  assert.equal(dbl.lines.length, 2);
  const [l1, l2] = dbl.lines;
  assert.equal(l1[0], l1[2]); // vertical C=O in the fixture: parallel vertical lines
  assert.equal(l2[0], l2[2]);
  assert.notEqual(l1[0], l2[0]);
  assert.equal(l1[1], l2[1]);
});

test('benzene: 3 doubles, offset line inside ring', () => {
  const s = svg(fx.benzene);
  const bs = bonds(s);
  assert.equal(bs.filter((b) => b.o === 2).length, 3);
  const [cx, cy] = [0, 0].map((_, k) => bs.reduce((acc, b) => acc + b.lines[0][k] + b.lines[0][k + 2], 0) / 12);
  for (const b of bs.filter((x) => x.o === 2)) {
    assert.equal(b.lines.length, 2);
    const d = (l) => Math.hypot((l[0] + l[2]) / 2 - cx, (l[1] + l[3]) / 2 - cy);
    const [outer, inner] = b.lines[0] && d(b.lines[0]) > d(b.lines[1]) ? [b.lines[0], b.lines[1]] : [b.lines[1], b.lines[0]];
    assert.ok(d(inner) < d(outer));
    const len = (l) => Math.hypot(l[2] - l[0], l[3] - l[1]);
    assert.ok(len(inner) < len(outer));
  }
  assert.equal(count(s, /<line/g), 9);
});

test('ethene symmetric double; co2 two doubles', () => {
  const b = bonds(svg(fx.ethene));
  assert.equal(b[0].lines.length, 2);
  const [a, c] = b[0].lines;
  assert.equal(a[0], c[0]); // same x extent: lines straddle the axis symmetrically
  assert.ok(Math.abs((a[1] + c[1]) / 2 - (a[3] + c[3]) / 2) < 0.01);
  assert.equal(count(svg(fx.co2), /<line/g), 4);
});

test('triple bond draws 3 lines', () => {
  const m = fx.clone(fx.ethene);
  m.bonds[0].o = 3;
  const b = bonds(Chem.draw.svg(m, { explicit: false }));
  assert.equal(b[0].lines.length, 3);
});

test('highlight by group id, array, raw atoms, object form', () => {
  assert.equal(count(svg(fx.ethanol, { highlight: 'alcohol' }), /<g class="hl" data-group="alcohol"/g), 1);
  assert.equal(count(svg(fx.ethanol), /class="hl"/g), 0);
  assert.match(svg(fx.ethanol, { highlight: 'alcohol' }), /var\(--g-alcohol\)/);
  assert.match(svg(fx.ethanol, { highlight: ['alcohol'] }), /data-group="alcohol"/);
  const raw = svg(fx.ethanol, { highlight: [0, 1] });
  assert.match(raw, /data-group="generic"/);
  assert.match(raw, /var\(--g-generic\)/);
  const obj = svg(fx.ethanol, { highlight: { atoms: [1, 2], color: '--g-ester' } });
  assert.match(obj, /var\(--g-ester\)/);
  assert.equal(count(obj, /<circle/g), 2);
  assert.equal(vb(raw).join(), vb(svg(fx.ethanol)).join());
});

test('highlight multiple groups in precedence order', () => {
  const s = svg(fx.aceticAcid, { highlight: ['alcohol', 'carboxylic_acid'] });
  assert.equal(count(s, /class="hl"/g), 1); // alcohol not present in mol groups
});

test('dim wraps non-highlighted parts', () => {
  const s = svg(fx.ethanol, { highlight: [2], dim: true });
  assert.match(s, /<g class="dimmed" opacity="0.35">/);
  assert.ok(!/class="dimmed"/.test(svg(fx.ethanol, { dim: true })));
});

test('determinism', () => {
  for (const o of [{}, { explicit: true }, { style: 'ball' }, { highlight: 'aromatic' }]) {
    assert.equal(svg(fx.benzene, o), svg(fx.benzene, o));
  }
});

test('single atoms skeletal labels', () => {
  assert.ok(/CH4/.test(plain(svg(fx.methane))));
  assert.match(svg(fx.methane), /CH<tspan[^>]*>4<\/tspan>/);
  assert.match(svg(fx.water), /H<tspan[^>]*>2<\/tspan>O/);
  assert.ok(plain(svg(fx.hcl)).includes('HCl'));
});

test('single atoms explicit', () => {
  assert.equal(count(svg(fx.methane, { explicit: true }), /class="hatom"/g), 4);
  assert.equal(count(svg(fx.water, { explicit: true }), /class="hatom"/g), 2);
  assert.equal(count(svg(fx.hcl, { explicit: true }), /class="hatom"/g), 1);
});

test('ball style circle counts and no text labels', () => {
  const circles = (m) => count(svg(m, { style: 'ball' }), /<circle/g);
  assert.equal(circles(fx.methane), 5);
  assert.equal(circles(fx.co2), 3);
  assert.equal(circles(fx.ethanol), 9);
  assert.ok(!/<text/.test(svg(fx.ethanol, { style: 'ball' })));
  const co2 = svg(fx.co2, { style: 'ball' });
  assert.equal(count(co2, /<line/g), 4);
  assert.equal(count(co2, /class="hatom/g), 0);
  assert.match(svg(fx.ethanol, { style: 'ball', highlight: 'alcohol' }), /class="hl"/);
});

test('legend lists exactly the elements present', () => {
  const chips = (m) => [...Chem.draw.legend(fx.clone(m)).matchAll(/data-el="(\w+)"/g)].map((x) => x[1]);
  assert.deepEqual(chips(fx.ethanol), ['C', 'H', 'O']);
  assert.deepEqual(chips(fx.co2), ['C', 'O']);
  assert.deepEqual(chips(fx.hcl), ['H', 'Cl']);
});

test('phosphoric acid: 3 H on O, none on P', () => {
  const s = svg(fx.phosphoricAcid, { explicit: true });
  assert.equal(count(s, /class="hatom"/g), 3);
  assert.equal(count(s, /data-p="0"/g), 0);
});

test('default is explicit atoms (all C and H drawn)', () => {
  const s = Chem.draw.svg(fx.clone(fx.ethanol));
  assert.equal(count(s, /class="hatom"/g), 6);
});
