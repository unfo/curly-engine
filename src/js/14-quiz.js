/* Chem.quiz: question generation, checking, weights, stats. Pure logic, no DOM. See spec/06-quiz.md. */
(function (Q) {
  var U = Chem.util;
  var TOPICS = ['name_to_structure', 'structure_to_name', 'spot_group', 'match_product',
    'structure_to_formula', 'name_formula_pair', 'name_to_formula'];
  var POS_GROUPS = ['alcohol', 'ketone', 'amine'];
  var GEN_GROUPS = ['alcohol', 'aldehyde', 'ketone', 'carboxylic_acid', 'amine', 'ester'];
  var CONFUSION = {
    ester: ['ether', 'carboxylic_acid', 'ketone'], ether: ['ester', 'alcohol', 'ketone'],
    alcohol: ['ether', 'phenol', 'carboxylic_acid'], ketone: ['aldehyde', 'ester', 'amide'],
    aldehyde: ['ketone', 'alcohol', 'carboxylic_acid'], amine: ['amide', 'alcohol', 'ether'],
    amide: ['amine', 'ester', 'carboxylic_acid'], carboxylic_acid: ['ester', 'alcohol', 'aldehyde'],
    phenol: ['alcohol', 'ether', 'aromatic'], aromatic: ['alkene', 'phenol', 'alkyne'],
    alkene: ['alkyne', 'aromatic', 'ether'], alkyne: ['alkene', 'aromatic', 'ketone']
  };

  var seeded = null;
  // Test/UI hook: Chem.quiz.seed(n) makes Chem.quiz.rng() deterministic; seed(null) restores Math.random.
  Q.seed = function (n) { seeded = n == null ? null : U.mulberry32(n); };
  Q.rng = function () { return seeded ? seeded() : Math.random(); };

  Q.TOPICS = TOPICS;
  Q.CONFUSION = CONFUSION;
  Q.builders = {}; // type -> function(rng, opts) -> question; later tasks register more types
  Q.types = function () { return TOPICS.filter(function (t) { return !!Q.builders[t]; }); };

  function ri(rng, n) { return Math.floor(rng() * n); }
  function pick(arr, rng) { return arr[ri(rng, arr.length)]; }
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = (Math.imul(h, 33) + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // Structural signature: formula + hash of per-atom (element, degree, bond orders, neighbour shapes).
  function signature(mol) {
    var inc = mol.atoms.map(function () { return []; });
    (mol.bonds || []).forEach(function (b) { inc[b.a].push({ j: b.b, o: b.o }); inc[b.b].push({ j: b.a, o: b.o }); });
    var d0 = mol.atoms.map(function (a, i) {
      return a.el + inc[i].length + ':' + inc[i].map(function (x) { return x.o; }).sort().join('');
    });
    var d1 = d0.map(function (d, i) {
      return d + '(' + inc[i].map(function (x) { return x.o + d0[x.j]; }).sort().join(',') + ')';
    });
    return Chem.mol.formula(mol) + '|' + hash(d1.sort().join(';'));
  }
  Q.signature = signature;

  // ---- generated molecules -------------------------------------------------
  var specIndex = null, genCache = {};
  function index() {
    if (!specIndex) {
      specIndex = {};
      Chem.gen.allSpecs().forEach(function (s) { specIndex[Chem.gen.key(s)] = s; });
    }
    return specIndex;
  }
  function genInfo(spec) {
    var k = Chem.gen.key(spec);
    if (!genCache[k]) {
      var mol = Chem.gen.build(spec).mol, nm = Chem.naming.name(spec);
      genCache[k] = { key: k, spec: spec, mol: mol, sig: signature(mol), nameEn: nm.en.full, nameFi: nm.fi.full, nm: nm };
    }
    return genCache[k];
  }
  function canonical(c) {
    var s = Chem.gen.normalize(c).spec;
    if (!Chem.gen.validate(s).ok) return null;
    return index()[Chem.gen.key(s)] || null;
  }

  function gpos(s) { return s.groupPos; }
  var pools = {};
  Q.pool = function (level) {
    level = U.clamp(level || 1, 1, 3);
    if (!pools[level]) {
      pools[level] = Object.keys(index()).map(function (k) { return index()[k]; }).filter(function (s) {
        if (level === 3) return true;
        if (s.n > 6) return false;
        if (level === 1) return s.unsat === 'ane' && (!s.group || (s.group === 'alcohol' && (s.family === 'ring' || gpos(s) === 1)));
        if (s.group === 'ester') return false;
        if (s.family === 'chain' && POS_GROUPS.indexOf(s.group) >= 0) return gpos(s) === (s.group === 'ketone' ? 2 : 1);
        return s.unsatPos === 1;
      });
    }
    return pools[level];
  };

  // Single-aspect variants of a spec, as canonical valid specs (deterministic order).
  Q.nearSpecs = function (spec) {
    var G = Chem.gen, out = [], seen = {};
    seen[G.key(spec)] = 1;
    function add(patch) {
      var c = {}, k;
      for (k in spec) c[k] = spec[k];
      for (k in patch) c[k] = patch[k];
      var cs = canonical(c);
      if (!cs) return;
      var key = G.key(cs);
      if (seen[key]) return;
      seen[key] = 1;
      out.push(cs);
    }
    [1, -1, 2, -2].forEach(function (d) { add({ n: spec.n + d }); });
    if (spec.group === 'ester') [1, -1].forEach(function (d) { add({ esterAlkylN: spec.esterAlkylN + d }); });
    if (spec.family === 'chain') {
      if (POS_GROUPS.indexOf(spec.group) >= 0) for (var p = 1; p <= 5; p++) add({ groupPos: p });
      if (!spec.group && spec.unsat !== 'ane') for (var q = 1; q <= 5; q++) add({ unsatPos: q });
    }
    if (!spec.group) ['ane', 'ene', 'yne'].forEach(function (u) { add({ unsat: u }); });
    [null].concat(GEN_GROUPS).forEach(function (g) { add({ group: g }); });
    add({ family: spec.family === 'ring' ? 'chain' : 'ring' });
    return out;
  };

  function partition(list, test) {
    return list.filter(test).concat(list.filter(function (x) { return !test(x); }));
  }

  // 3 distractor generated molecules: unique signature and name, near ones first, in-level ones first.
  function genDistractors(ans, level, rng, need) {
    var inPool = {};
    Q.pool(level).forEach(function (s) { inPool[Chem.gen.key(s)] = 1; });
    var near = partition(U.shuffle(Q.nearSpecs(ans.spec), rng), function (s) { return inPool[Chem.gen.key(s)]; });
    var fill = U.shuffle(Q.pool(level), rng).concat(U.shuffle(Q.pool(3), rng));
    var sigs = {}, names = {}, out = [];
    sigs[ans.sig] = 1; names[ans.nameEn] = 1;
    near.concat(fill).forEach(function (s) {
      if (out.length >= need) return;
      var i = genInfo(s);
      if (sigs[i.sig] || names[i.nameEn] || !i.nm.ok) return;
      sigs[i.sig] = 1; names[i.nameEn] = 1; out.push(i);
    });
    return out;
  }

  // ---- shared helpers ------------------------------------------------------
  function termLabel(id) {
    var t = Chem.data.terms[id];
    return { en: t ? t.en : id, fi: t ? t.fi : id };
  }
  function groupOpt(id) {
    var l = termLabel(id);
    return { kind: 'group', ref: id, key: id, labelEn: l.en, labelFi: l.fi };
  }
  function molOptGen(i) { return { kind: 'mol', ref: i.key, spec: i.spec, key: i.key, labelEn: i.nameEn, labelFi: i.nameFi }; }
  function nameOpt(i) { return { kind: 'name', ref: i.nameEn, key: i.nameEn, labelEn: i.nameEn, labelFi: i.nameFi }; }
  function molOptLib(m) { return { kind: 'mol', ref: m.id, molId: m.id, key: m.id, labelEn: m.name.en, labelFi: m.name.fi }; }
  function productOpt(m) { return { kind: 'product', ref: m.id, molId: m.id, key: m.id, labelEn: m.name.en, labelFi: m.name.fi }; }

  // correct: array of indices into `options` (pre-shuffle). Shuffles with the seeded rng.
  function assemble(q, options, correct, rng) {
    var order = U.shuffle(options.map(function (o, i) { return i; }), rng);
    q.options = order.map(function (i) { return options[i]; });
    q.answer = [];
    order.forEach(function (orig, k) { if (correct.indexOf(orig) >= 0) q.answer.push(k); });
    q.multi = correct.length > 1 || !!q.multi;
    return q;
  }
  function base(type, rng, subject, key) {
    return { id: 'q-' + Math.floor(rng() * 1e9).toString(36), type: type, topic: type, key: type + ':' + key, subject: subject };
  }

  function suffixInfo(spec) {
    var g = spec.group, D = Chem.data.groups;
    if (g) return { group: g, suffix: D[g].suffix };
    if (spec.unsat === 'ene') return { group: 'alkene', suffix: D.alkene.suffix };
    if (spec.unsat === 'yne') return { group: 'alkyne', suffix: D.alkyne.suffix };
    return { group: null, suffix: { en: '-ane', fi: '-aani' } };
  }
  function nameVars(i) {
    var s = suffixInfo(i.spec);
    return { nameEn: i.nameEn, nameFi: i.nameFi, group: s.group, suffix: s.suffix };
  }

  // ---- name_to_structure / structure_to_name -------------------------------
  function nameQuestion(type, rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3), ans = genInfo(pick(Q.pool(level), rng));
    var ds = genDistractors(ans, level, rng, 3), all = [ans].concat(ds), v = nameVars(ans);
    var q = base(type, rng, ans.key, ans.key);
    if (type === 'name_to_structure') {
      q.prompt = { kind: 'name', ref: ans.key, labelEn: ans.nameEn, labelFi: ans.nameFi };
      q = assemble(q, all.map(molOptGen), [0], rng);
    } else {
      q.prompt = { kind: 'mol', spec: ans.spec };
      q = assemble(q, all.map(nameOpt), [0], rng);
    }
    q.explain = { key: 'quiz.explain.name', vars: v };
    q.hint = { key: 'quiz.hint.suffix', vars: { group: v.group, suffix: v.suffix } };
    return q;
  }
  Q.builders.name_to_structure = function (rng, opts) { return nameQuestion('name_to_structure', rng, opts); };
  Q.builders.structure_to_name = function (rng, opts) { return nameQuestion('structure_to_name', rng, opts); };

  // ---- spot_group ----------------------------------------------------------
  function distinctGroups(mol) { return Chem.mol.groupsOf(mol); }

  function groupDistractors(answer, present, rng, need) {
    var out = [], all = Object.keys(Chem.data.groups);
    function take(list) {
      list.forEach(function (g) { if (out.length < need && g !== answer && out.indexOf(g) < 0) out.push(g); });
    }
    var conf = CONFUSION[answer] || [];
    take(conf.filter(function (g) { return present.indexOf(g) < 0; }));
    take(conf);
    take(U.shuffle(all, rng).filter(function (g) { return present.indexOf(g) < 0; }));
    take(U.shuffle(all, rng));
    return out;
  }

  function spotPool(level, rng) {
    var lib = Chem.data.molecules.filter(function (m) {
      var n = distinctGroups(m).length;
      return n >= 1 && n <= level;
    });
    var gen = Q.pool(level).map(genInfo).filter(function (i) { return i.mol.groups.length > 0; });
    var useGen = gen.length && (!lib.length || rng() < 0.5);
    return useGen ? { gen: pick(gen, rng) } : { lib: pick(lib, rng) };
  }

  function spotSingle(rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3), p = spotPool(level, rng);
    var mol = p.gen ? p.gen.mol : p.lib, sub = p.gen ? p.gen.key : p.lib.id;
    var gi = ri(rng, mol.groups.length), g = mol.groups[gi], present = distinctGroups(mol);
    var ids = [g.id].concat(groupDistractors(g.id, present, rng, 3));
    var q = base('spot_group', rng, sub, sub + ':' + g.id + ':' + gi);
    q.prompt = { kind: 'group', groupId: g.id, atoms: g.atoms.slice() };
    if (p.gen) q.prompt.spec = p.gen.spec; else q.prompt.molId = p.lib.id;
    q = assemble(q, ids.map(groupOpt), [0], rng);
    q.explain = { key: 'quiz.explain.group', vars: { group: g.id } };
    q.hint = { key: 'quiz.hint.look', vars: { group: g.id } };
    return q;
  }

  function spotMulti(rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3);
    var all = Chem.data.molecules.filter(function (m) { var n = distinctGroups(m).length; return n >= 2 && n <= 4; });
    var lim = all.filter(function (m) { return distinctGroups(m).length <= level + 1; });
    var m = pick(lim.length ? lim : all, rng), present = distinctGroups(m);
    var ids = present.slice();
    present.forEach(function (g) {
      (CONFUSION[g] || []).forEach(function (c) { if (ids.length < 6 && ids.indexOf(c) < 0 && present.indexOf(c) < 0) ids.push(c); });
    });
    U.shuffle(Object.keys(Chem.data.groups), rng).forEach(function (g) { if (ids.length < 6 && ids.indexOf(g) < 0) ids.push(g); });
    var q = base('spot_group', rng, m.id, m.id + ':multi');
    q.multi = true;
    q.prompt = { kind: 'group', molId: m.id, multi: true };
    q = assemble(q, ids.map(groupOpt), present.map(function (g) { return ids.indexOf(g); }), rng);
    q.explain = { key: 'quiz.explain.groups', vars: { groups: present } };
    q.hint = null;
    return q;
  }

  Q.builders.spot_group = function (rng, opts) {
    var multi = opts.multi != null ? !!opts.multi : rng() < 0.3;
    return multi ? spotMulti(rng, opts) : spotSingle(rng, opts);
  };

  // ---- match_product -------------------------------------------------------
  Q.builders.match_product = function (rng, opts) {
    var lib = Chem.data.molecules, level = U.clamp(opts.level || 1, 1, 3);
    var cats = opts.categories && opts.categories.length ? opts.categories : null;
    function inCat(m) { return !cats || (m.category || []).some(function (c) { return cats.indexOf(c) >= 0; }); }
    var pool = lib.filter(function (m) { return inCat(m) && (m.difficulty || 3) <= level; });
    if (pool.length < 4) pool = lib.filter(inCat);
    if (pool.length < 4) pool = lib;
    var ans = pick(pool, rng), ag = distinctGroups(ans);
    var shares = function (m) { return distinctGroups(m).some(function (g) { return ag.indexOf(g) >= 0; }); };
    var others = lib.filter(function (m) { return m.id !== ans.id; });
    var cand = partition(U.shuffle(others, rng), shares);
    var byName = rng() < 0.5; // true: name shown, pick structure
    var sigs = {}, names = {}, ds = [];
    sigs[signature(ans)] = 1; names[ans.name.en] = 1;
    cand.forEach(function (m) {
      if (ds.length >= 3) return;
      var s = signature(m);
      if (sigs[s] || names[m.name.en]) return;
      sigs[s] = 1; names[m.name.en] = 1; ds.push(m);
    });
    var q = base('match_product', rng, ans.id, ans.id + ':' + (byName ? 'n' : 's'));
    var all = [ans].concat(ds);
    if (byName) {
      q.prompt = { kind: 'product', molId: ans.id, labelEn: ans.name.en, labelFi: ans.name.fi };
      q = assemble(q, all.map(molOptLib), [0], rng);
    } else {
      q.prompt = { kind: 'mol', molId: ans.id };
      q = assemble(q, all.map(productOpt), [0], rng);
    }
    q.explain = { key: 'quiz.explain.product', vars: { molId: ans.id, groups: ag } };
    q.hint = ag.length ? { key: 'quiz.hint.group', vars: { group: pick(ag, rng) } } : null;
    return q;
  };

  // ---- public API ----------------------------------------------------------
  Q.make = function (type, rng, opts) {
    var b = Q.builders[type];
    if (!b) throw new Error('quiz: unknown type ' + type);
    return b(rng || Math.random, opts || {});
  };

  Q.check = function (q, selected) {
    var sel = [];
    (selected || []).forEach(function (i) { if (sel.indexOf(i) < 0) sel.push(i); });
    var ok = sel.length === q.answer.length && q.answer.every(function (i) { return sel.indexOf(i) >= 0; });
    return { correct: ok, correctIdx: q.answer.slice() };
  };

  Q.weights = function (stats) {
    var w = {};
    TOPICS.forEach(function (t) {
      var s = stats && stats[t], acc = s && s.seen > 0 ? s.correct / s.seen : 0.5;
      w[t] = 1 + (1 - acc) * 2;
    });
    return w;
  };

  Q.record = function (topic, correct) {
    try {
      var st = (Chem.storage.get().stats || {})[topic] || {};
      var upd = { stats: {} };
      upd.stats[topic] = { seen: (st.seen || 0) + 1, correct: (st.correct || 0) + (correct ? 1 : 0) };
      Chem.storage.patch(upd);
    } catch (e) { /* stats are best-effort */ }
  };

  function weightedPick(types, w, rng) {
    var total = types.reduce(function (a, t) { return a + w[t]; }, 0), r = rng() * total;
    for (var i = 0; i < types.length; i++) { r -= w[types[i]]; if (r < 0) return types[i]; }
    return types[types.length - 1];
  }

  Q.round = function (rng, opts) {
    opts = opts || {};
    var count = opts.count || 10;
    var types = Q.types().filter(function (t) { return !opts.topics || opts.topics.indexOf(t) >= 0; });
    if (!types.length) throw new Error('quiz: no topics');
    var stats = opts.stats || (function () { try { return Chem.storage.get().stats; } catch (e) { return {}; } })();
    var w = Q.weights(stats), slots = [], left = types.slice(), i;
    // First slots cover distinct types (weighted), the rest are weighted draws; then shuffled.
    for (i = 0; i < count && left.length && i < 3; i++) {
      var t = weightedPick(left, w, rng);
      slots.push(t); left.splice(left.indexOf(t), 1);
    }
    while (slots.length < count) slots.push(weightedPick(types, w, rng));
    slots = U.shuffle(slots, rng);
    var subjects = {}, keys = {}, out = [];
    slots.forEach(function (type, n) {
      var q = null;
      for (var tries = 0; tries < 60; tries++) {
        q = Q.make(type, rng, opts);
        if (!keys[q.key] && (!subjects[q.subject] || tries >= 40)) break;
      }
      keys[q.key] = 1; subjects[q.subject] = 1;
      q.id = 'q-' + (n + 1);
      out.push(q);
    });
    return out;
  };
})(Chem.quiz);
