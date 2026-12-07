/* Chem.quiz name_to_formula (no structure; vocabulary drill). See spec/06-quiz.md. */
(function (Q) {
  var U = Chem.util;
  var ELSWAP = { Na: 'K', K: 'Na', Ca: 'Mg', Mg: 'Ca', Cu: 'Fe', Fe: 'Cu', Cl: 'Br', Al: 'Ga', Si: 'C', S: 'O' };

  function ri(rng, n) { return Math.floor(rng() * n); }
  function pick(arr, rng) { return arr[ri(rng, arr.length)]; }

  // Pool entry: {id, name, formula, mol|deck}. Molecule formulas are Hill order, deck formulas as written.
  function fromMol(m) { return { id: m.id, name: m.name, formula: Chem.mol.formula(m), mol: m }; }
  function fromDeck(d) { return { id: d.id, name: d.name, formula: d.formulaDisplay || d.formula, deck: d }; }
  function covalent(level) {
    var max = level === 1 ? 5 : 99;
    return Chem.data.molecules.filter(function (m) { return m.atoms.length <= max; }).map(fromMol);
  }
  function deck() { return (Chem.data.saltDeck || []).map(fromDeck); }

  // Near-miss formula strings for a molecule (count variants) or a deck entry (digit/element tweaks).
  function nearMisses(p) {
    var out = [];
    if (p.mol) {
      Q.variantsOf(Chem.mol.counts(p.mol)).forEach(function (c) { out.push(Q.hillOf(c)); });
      return out;
    }
    var f = p.formula;
    f.replace(/\d+/g, function (d, at) {
      var n = parseInt(d, 10);
      out.push(f.slice(0, at) + (n + 1) + f.slice(at + d.length));
      if (n > 2) out.push(f.slice(0, at) + (n - 1) + f.slice(at + d.length));
      else if (n === 2) out.push(f.slice(0, at) + f.slice(at + d.length));
    });
    f.replace(/[A-Z][a-z]?/g, function (el, at) {
      if (ELSWAP[el]) out.push(f.slice(0, at) + ELSWAP[el] + f.slice(at + el.length));
    });
    return out;
  }

  Q.builders.name_to_formula = function (rng, opts) {
    var level = U.clamp(opts.level || 1, 1, 3);
    var cov = covalent(level), dk = deck();
    var ans = (level === 3 && rng() < 0.4) ? pick(dk, rng) : pick(cov, rng);
    var reverse = rng() < 0.5;
    var peers = ans.deck ? dk.concat(level === 3 ? cov : []) : cov.concat(level === 3 ? dk : []);
    var others = U.shuffle(peers.filter(function (p) { return p.id !== ans.id && p.formula !== ans.formula && p.name.en !== ans.name.en; }), rng);
    var out = [], seen = {};
    seen[reverse ? ans.name.en : ans.formula] = 1;
    function add(o) { if (!seen[o.key] && out.length < 3) { seen[o.key] = 1; out.push(o); } }
    function fOpt(f) { return { kind: 'formula', ref: f, key: f, formula: f, labelEn: f, labelFi: f }; }
    function nOpt(p) { return { kind: 'name', ref: p.id, key: p.name.en, labelEn: p.name.en, labelFi: p.name.fi }; }

    if (reverse) others.slice(0, 3).forEach(function (p) { add(nOpt(p)); });
    else {
      var near = U.shuffle(nearMisses(ans), rng).filter(function (f) { return f !== ans.formula; });
      near.slice(0, 2).forEach(function (f) { add(fOpt(f)); });
      others.forEach(function (p) { add(fOpt(p.formula)); });
      near.forEach(function (f) { add(fOpt(f)); });
    }
    var first = reverse ? nOpt(ans) : fOpt(ans.formula);
    var all = [first].concat(out);
    var order = U.shuffle(all.map(function (o, i) { return i; }), rng);
    var q = { id: 'q-' + Math.floor(rng() * 1e9).toString(36), type: 'name_to_formula', topic: 'name_to_formula',
      key: 'name_to_formula:' + ans.id + (reverse ? ':r' : ''), subject: ans.id };
    q.prompt = reverse ? { kind: 'formula', formula: ans.formula } : { kind: 'name', labelEn: ans.name.en, labelFi: ans.name.fi };
    q.options = order.map(function (i) { return all[i]; });
    q.answer = [order.indexOf(0)];
    q.multi = false;
    q.hint = null;
    if (ans.deck) {
      q.explain = { key: ans.deck.network ? 'quiz.explain.network' : 'quiz.explain.ions', vars: { nameEn: ans.name.en, nameFi: ans.name.fi, formula: ans.formula,
        ions: ans.deck.network ? null : Chem.mol.ionsText(ans.deck), network: !!ans.deck.network } };
    } else {
      var c = Chem.mol.counts(ans.mol);
      q.explain = { key: 'quiz.explain.counts', vars: { molId: ans.id, counts: c, formula: ans.formula } };
    }
    return q;
  };
})(Chem.quiz);
