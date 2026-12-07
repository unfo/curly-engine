/* Chem.quiz formula types: structure_to_formula, name_formula_pair. See spec/06-quiz.md. */
(function (Q) {
  var U = Chem.util;
  var EL = ['C', 'H', 'N', 'O', 'S', 'P', 'Cl'];
  var SWAPS = [['O', 'N'], ['N', 'O'], ['C', 'O'], ['O', 'C']];

  function ri(rng, n) { return Math.floor(rng() * n); }
  function pick(arr, rng) { return arr[ri(rng, arr.length)]; }

  function clean(c) {
    var o = {};
    Object.keys(c).forEach(function (k) { if (c[k] > 0) o[k] = c[k]; });
    return o;
  }
  // Element-count multiset key, e.g. "C2H6O1".
  function ckey(c) {
    return Object.keys(c).filter(function (k) { return c[k] > 0; }).sort().map(function (k) { return k + c[k]; }).join('');
  }
  // Hill-order formula string (C, H, rest alphabetical; no carbon: alphabetical).
  function hill(c) {
    var keys = Object.keys(c).filter(function (k) { return c[k] > 0; }), hasC = !!c.C;
    var rest = keys.filter(function (k) { return !(hasC && (k === 'C' || k === 'H')); }).sort();
    var order = hasC ? ['C'].concat(c.H ? ['H'] : [], rest) : rest;
    return order.map(function (k) { return k + (c[k] > 1 ? c[k] : ''); }).join('');
  }
  // "C 2 · H 6 · O 1" in conventional order.
  Q.countsText = function (c) {
    var f = hill(c), order = [];
    (f.match(/Cl|[A-Z]/g) || []).forEach(function (e) { if (order.indexOf(e) < 0) order.push(e); });
    return order.map(function (e) { return e + ' ' + c[e]; }).join(' · ');
  };

  function variants(c) {
    var out = [];
    function add(m) { m = clean(m); if (m.C || m.H) out.push(m); }
    EL.forEach(function (el) {
      if (!c[el]) return;
      [1, -1].forEach(function (d) { var m = JSON.parse(JSON.stringify(c)); m[el] += d; add(m); });
    });
    SWAPS.forEach(function (s) {
      if (!c[s[0]]) return;
      var m = JSON.parse(JSON.stringify(c));
      m[s[0]] -= 1; m[s[1]] = (m[s[1]] || 0) + 1; add(m);
    });
    return out;
  }

  Q.hillOf = hill; Q.variantsOf = variants; // shared with name_to_formula (14c)

  function pool(level) {
    var max = level === 1 ? 8 : level === 2 ? 15 : 25;
    return Chem.data.molecules.filter(function (m) { return m.atoms.length <= max; });
  }

  // Distinct-count distractor formulas (as count objects): two variants + one other molecule, then fill.
  function formulaDistractors(m, c, level, rng) {
    var seen = {}, out = [];
    seen[ckey(c)] = 1;
    function take(cc) { var k = ckey(cc); if (!seen[k] && out.length < 3) { seen[k] = 1; out.push(cc); } }
    var vs = U.shuffle(variants(c), rng);
    var others = U.shuffle(pool(3).filter(function (x) { return x.id !== m.id; }), rng).map(Chem.mol.counts);
    vs.slice(0, 2).forEach(take);
    others.slice(0, 6).forEach(take);
    vs.slice(2).concat(others).forEach(take);
    return out;
  }

  function asBase(type, rng, m, opts) {
    var q = { id: 'q-' + Math.floor(rng() * 1e9).toString(36), type: type, topic: type, key: type + ':' + m.id, subject: m.id };
    q.view = opts.view === 'skeletal' ? 'skeletal' : 'ball';
    q.prompt = { kind: 'mol', molId: m.id };
    return q;
  }
  function finish(q, options, rng) {
    var order = U.shuffle(options.map(function (o, i) { return i; }), rng);
    q.options = order.map(function (i) { return options[i]; });
    q.answer = [order.indexOf(0)];
    q.multi = false;
    return q;
  }
  function explainVars(m, c) {
    return { molId: m.id, counts: c, formula: hill(c), formulaDisplay: Chem.mol.formulaDisplay(m) };
  }

  Q.builders.structure_to_formula = function (rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3), m = pick(pool(level), rng), c = Chem.mol.counts(m);
    var all = [c].concat(formulaDistractors(m, c, level, rng));
    var q = asBase('structure_to_formula', rng, m, opts);
    q = finish(q, all.map(function (cc) {
      var f = hill(cc);
      return { kind: 'formula', ref: ckey(cc), key: ckey(cc), formula: f, labelEn: f, labelFi: f };
    }), rng);
    q.explain = { key: 'quiz.explain.counts', vars: explainVars(m, c) };
    q.hint = { key: 'quiz.hint.carbons', vars: { carbons: c.C || 0 } };
    return q;
  };

  Q.builders.name_formula_pair = function (rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3), m = pick(pool(level), rng), c = Chem.mol.counts(m);
    var seen = {}, out = [];
    function pairOpt(nm, cc) {
      var f = hill(cc), k = nm.en + '|' + ckey(cc);
      return { kind: 'pair', ref: k, key: k, formula: f, nameEn: nm.en, nameFi: nm.fi,
        labelEn: nm.en + ' — ' + f, labelFi: nm.fi + ' — ' + f };
    }
    function add(o) { if (o && !seen[o.key] && out.length < 3) { seen[o.key] = 1; out.push(o); return true; } return false; }
    var ans = pairOpt(m.name, c);
    seen[ans.key] = 1;
    var others = U.shuffle(pool(3).filter(function (x) { return x.id !== m.id && x.name.en !== m.name.en; }), rng);
    var mixedN = level === 1 ? ri(rng, 2) : 1 + ri(rng, 2); // level 1: at most 1; levels 2-3: at least 1
    var vs = U.shuffle(variants(c), rng), i, mixed = 0;
    for (i = 0; mixed < mixedN && i < 6; i++) {
      var o = (i % 2 === 0 && vs[i >> 1]) ? pairOpt(m.name, vs[i >> 1]) : pairOpt(others[i].name, c);
      if (add(o)) mixed++;
    }
    var diffCounts = others.filter(function (x) { return ckey(Chem.mol.counts(x)) !== ckey(c); });
    diffCounts.concat(others).forEach(function (x) { add(pairOpt(x.name, Chem.mol.counts(x))); });
    var q = asBase('name_formula_pair', rng, m, opts);
    q = finish(q, [ans].concat(out), rng);
    q.explain = { key: 'quiz.explain.pair', vars: explainVars(m, c) };
    q.hint = null;
    return q;
  };
})(Chem.quiz);
