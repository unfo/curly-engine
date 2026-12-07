import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChem } from './helpers/load.mjs';

const Chem = loadChem();
const Q = Chem.quiz;
const J = (o) => JSON.parse(JSON.stringify(o));
const TYPES = ['name_to_structure', 'structure_to_name', 'spot_group', 'match_product'];

function checkQuestion(q, type) {
  assert.equal(q.type, type);
  assert.equal(q.topic, type);
  const keys = q.options.map((o) => o.key);
  assert.equal(new Set(keys).size, keys.length, 'unique option keys ' + keys);
  assert.ok(q.answer.length >= 1);
  q.answer.forEach((i) => assert.ok(Number.isInteger(i) && i >= 0 && i < q.options.length));
  assert.equal(new Set(q.answer).size, q.answer.length);
  if (q.multi) {
    assert.ok(q.answer.length >= 2, 'multi has >= 2 correct');
    assert.equal(q.options.length, 6);
  } else {
    assert.equal(q.answer.length, 1);
    assert.ok(q.options.length >= 3 && q.options.length <= 4);
  }
  q.options.forEach((o) => assert.ok(o.labelEn && o.labelFi));
  const sigs = q.options.filter((o) => o.kind === 'mol').map((o) => {
    const mol = o.spec ? Chem.gen.build(o.spec).mol : Chem.mol.byId(o.molId);
    return Q.signature(mol);
  });
  assert.equal(new Set(sigs).size, sigs.length, 'distinct structures');
  assert.ok(q.explain && q.explain.key && q.explain.vars);
  assert.ok(q.hint === null || q.hint.key);
  for (const o of q.options) if (o.kind === 'name') assert.ok(typeof o.ref === 'string');
}

for (const type of TYPES) {
  test('make ' + type + ': 200 seeded questions per level', () => {
    for (const level of [1, 2, 3]) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = Q.make(type, Chem.util.mulberry32(seed * 7 + level), { level });
        checkQuestion(q, type);
      }
    }
  });
  test('make ' + type + ': deterministic', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const a = J(Q.make(type, Chem.util.mulberry32(seed), { level: 2 }));
      const b = J(Q.make(type, Chem.util.mulberry32(seed), { level: 2 }));
      assert.deepEqual(a, b);
    }
  });
}

test('spot_group multi variant and highlight', () => {
  let multi = 0, single = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const q = Q.make('spot_group', Chem.util.mulberry32(seed), { level: 3 });
    if (q.multi) { multi++; assert.equal(q.prompt.multi, true); assert.equal(q.options.length, 6); }
    else { single++; assert.ok(q.prompt.groupId && q.prompt.atoms.length); assert.equal(q.options[q.answer[0]].ref, q.prompt.groupId); }
  }
  assert.ok(multi > 0 && single > 0);
  const m = Q.make('spot_group', Chem.util.mulberry32(3), { level: 2, multi: true });
  assert.equal(m.multi, true);
});

test('nearSpecs: valid, unique, differ from the spec', () => {
  const G = Chem.gen;
  for (const s of J(G.allSpecs())) {
    const near = Q.nearSpecs(s);
    const keys = new Set(near.map((n) => G.key(n)));
    assert.equal(keys.size, near.length);
    assert.ok(!keys.has(G.key(s)));
    near.forEach((n) => assert.ok(G.validate(n).ok));
  }
});

test('level pools are non-trivial and nested in size', () => {
  const [a, b, c] = [1, 2, 3].map((l) => Q.pool(l).length);
  assert.ok(a >= 20 && a < b && b < c, [a, b, c].join());
  assert.ok(Q.pool(1).every((s) => !s.group || s.group === 'alcohol'));
  assert.ok(Q.pool(2).every((s) => s.group !== 'ester'));
});

test('check', () => {
  const q = Q.make('name_to_structure', Chem.util.mulberry32(5), { level: 1 });
  const a = q.answer[0], wrong = (a + 1) % q.options.length;
  assert.deepEqual(J(Q.check(q, [a])), { correct: true, correctIdx: [a] });
  assert.equal(Q.check(q, [wrong]).correct, false);
  assert.equal(Q.check(q, []).correct, false);
  assert.equal(Q.check(q, [a, wrong]).correct, false);
  const m = Q.make('spot_group', Chem.util.mulberry32(9), { multi: true });
  assert.equal(Q.check(m, m.answer.slice().reverse()).correct, true);
  assert.equal(Q.check(m, m.answer.slice(1)).correct, false);
  assert.equal(Q.check(m, [...m.answer, ...m.options.map((o, i) => i).filter((i) => !m.answer.includes(i))]).correct, false);
});

test('weights: monotonic in accuracy, unseen = 0.5', () => {
  const w = J(Q.weights({ name_to_structure: { seen: 10, correct: 10 }, structure_to_name: { seen: 10, correct: 5 }, spot_group: { seen: 10, correct: 0 } }));
  assert.ok(w.name_to_structure < w.structure_to_name && w.structure_to_name < w.spot_group);
  assert.equal(w.match_product, 2);
  assert.equal(w.name_to_structure, 1);
  assert.equal(w.spot_group, 3);
  assert.equal(Object.keys(w).length, Q.TOPICS.length);
  assert.equal(Q.weights(undefined).spot_group, 2);
});

test('record accumulates in storage', () => {
  const C = loadChem();
  C.quiz.record('spot_group', true);
  C.quiz.record('spot_group', false);
  C.quiz.record('spot_group', true);
  C.quiz.record('match_product', false);
  const st = J(C.storage.get().stats);
  assert.deepEqual(st.spot_group, { seen: 3, correct: 2 });
  assert.deepEqual(st.match_product, { seen: 1, correct: 0 });
});

test('round: 10 questions, no duplicate prompts, >= 3 types, deterministic', () => {
  for (let seed = 1; seed <= 150; seed++) {
    for (const level of [1, 2, 3]) {
      if (level > 1 && seed > 30) continue;
      const r = Q.round(Chem.util.mulberry32(seed), { level, stats: {} });
      assert.equal(r.length, 10);
      assert.equal(new Set(r.map((q) => q.key)).size, 10);
      assert.equal(new Set(r.map((q) => q.subject)).size, 10);
      assert.equal(new Set(r.map((q) => q.id)).size, 10);
      assert.ok(new Set(r.map((q) => q.type)).size >= 3, 'seed ' + seed);
      r.forEach((q) => checkQuestion(q, q.type));
    }
  }
  const a = J(Q.round(Chem.util.mulberry32(4), { level: 2, stats: {} }));
  assert.deepEqual(a, J(Q.round(Chem.util.mulberry32(4), { level: 2, stats: {} })));
});

test('round: topic filter and weighting', () => {
  const r = Q.round(Chem.util.mulberry32(2), { level: 1, topics: ['match_product'], stats: {} });
  assert.ok(r.every((q) => q.type === 'match_product'));
  assert.throws(() => Q.make('nope', Chem.util.mulberry32(1)));
});

test('engine has no dependence on the DOM', () => {
  const C = loadChem();
  C.__document.createElement = () => { throw new Error('dom used'); };
  C.quiz.round(C.util.mulberry32(1), { stats: {} });
});

const FTYPES = ['structure_to_formula', 'name_formula_pair'];
const ckey = (m) => { const c = Chem.mol.counts(m); return Object.keys(c).sort().map((k) => k + c[k]).join(''); };

for (const type of FTYPES) {
  test('formula type ' + type + ': 200 seeded questions per level', () => {
    for (const level of [1, 2, 3]) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = Q.make(type, Chem.util.mulberry32(seed * 11 + level), { level });
        assert.equal(q.type, type);
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options.map((o) => o.key)).size, 4, 'unique keys');
        assert.equal(q.answer.length, 1);
        assert.ok(q.answer[0] >= 0 && q.answer[0] < 4);
        assert.equal(q.view, 'ball');
        const m = Chem.mol.byId(q.prompt.molId);
        if (level === 1) assert.ok(m.atoms.length <= 8, 'level 1 heavy atoms');
        assert.ok(m.atoms.length <= 25);
        const correct = q.options[q.answer[0]];
        assert.equal(correct.formula, Chem.mol.formula(m));
        if (type === 'structure_to_formula') {
          const keys = q.options.map((o) => o.ref);
          assert.equal(new Set(keys).size, 4, 'distinct element-count multisets');
          assert.equal(correct.ref, ckey(m));
          assert.equal(q.hint.vars.carbons, Chem.mol.counts(m).C || 0);
        } else {
          assert.equal(correct.nameEn, m.name.en);
          const mixed = q.options.filter((o, i) => i !== q.answer[0] && (o.nameEn === m.name.en || o.formula === correct.formula)).length;
          if (level === 1) assert.ok(mixed <= 1, 'level 1 mixed <= 1');
          else assert.ok(mixed >= 1, 'levels 2-3 have a mixed pair');
        }
        assert.equal(Q.make(type, Chem.util.mulberry32(5), { level, view: 'skeletal' }).view, 'skeletal');
      }
    }
  });
}

test('countsText order', () => {
  assert.equal(Q.countsText({ O: 1, H: 6, C: 2 }), 'C 2 · H 6 · O 1');
});

test('default round can include formula types', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) Q.round(Chem.util.mulberry32(seed), { level: 2, stats: {} }).forEach((q) => seen.add(q.type));
  FTYPES.forEach((t) => assert.ok(seen.has(t), t));
});

test('name_to_formula: 200 seeded generations per level', () => {
  const deckNames = new Set(Chem.data.saltDeck.map((d) => d.name.en));
  const deckFormulas = new Set(Chem.data.saltDeck.map((d) => d.formula));
  for (const level of [1, 2, 3]) {
    let deckSeen = 0;
    const rng = Chem.util.mulberry32(100 + level);
    for (let i = 0; i < 200; i++) {
      const q = Q.make('name_to_formula', rng, { level });
      checkQuestion(q, 'name_to_formula');
      assert.equal(q.options.length, 4);
      const ans = q.options[q.answer[0]];
      const isDeck = q.prompt.kind === 'name' ? deckNames.has(q.prompt.labelEn) : deckFormulas.has(q.prompt.formula);
      if (q.prompt.kind === 'name') {
        assert.equal(ans.kind, 'formula');
        const m = Chem.data.molecules.find((x) => x.name.en === q.prompt.labelEn);
        if (m) assert.equal(ans.formula, Chem.mol.formula(m));
      } else assert.equal(ans.kind, 'name');
      if (isDeck) deckSeen++;
      if (level === 1) {
        assert.ok(!isDeck, 'level 1 has no deck entries');
        q.options.forEach((o) => assert.ok(!deckNames.has(o.labelEn) && !deckFormulas.has(o.formula)));
        if (q.prompt.kind === 'name') {
          const m = Chem.data.molecules.find((x) => x.name.en === q.prompt.labelEn);
          assert.ok(m.atoms.length <= 5);
        }
      }
    }
    if (level === 3) assert.ok(deckSeen > 0, 'level 3 includes deck entries');
    else assert.equal(deckSeen, 0);
  }
});

test('name_to_formula explanation for deck entries lists ions', () => {
  const rng = Chem.util.mulberry32(9);
  let found = false;
  for (let i = 0; i < 200 && !found; i++) {
    const q = Q.make('name_to_formula', rng, { level: 3 });
    if (q.explain.key.startsWith('quiz.explain.') && q.explain.vars.ions) { found = true; assert.match(q.explain.vars.ions, /⁺|⁻/); }
  }
  assert.ok(found);
});

test('default round can include name_to_formula', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) Q.round(Chem.util.mulberry32(seed), { level: 3, stats: {} }).forEach((q) => seen.add(q.type));
  assert.ok(seen.has('name_to_formula'));
  assert.ok(Q.types().includes('name_to_formula'));
});
