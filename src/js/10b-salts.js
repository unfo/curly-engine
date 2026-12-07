/* Salt/mineral deck helpers: ion text and data checks. See spec/02-data-schemas.md. */
(function (M) {
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '+': '⁺', '-': '⁻' };
  var SUB = '₀₁₂₃₄₅₆₇₈₉';

  function charge(ion) {
    var m = /^(\d*)([+-])$/.exec(ion.charge || '');
    return m ? (m[2] === '+' ? 1 : -1) * (m[1] ? parseInt(m[1], 10) : 1) : NaN;
  }
  function subs(s) { return String(s).replace(/\d/g, function (d) { return SUB[+d]; }); }
  function ionText(ion) {
    return subs(ion.sym) + String(ion.charge || '').replace(/[0-9+-]/g, function (c) { return SUP[c]; });
  }
  // "Na⁺ + Cl⁻", "Mg²⁺ + 2 OH⁻"; network entries have no ions.
  M.ionsText = function (entry) {
    return (entry.ions || []).map(function (i) { return (i.n > 1 ? i.n + ' ' : '') + ionText(i); }).join(' + ');
  };

  // Element counts of a formula with optional brackets, e.g. "KAl(SO4)2"; null if malformed.
  function parse(str) {
    var pos = 0;
    function num() { var m = /^\d+/.exec(str.slice(pos)); if (!m) return 1; pos += m[0].length; return parseInt(m[0], 10); }
    function group() {
      var c = {};
      while (pos < str.length && str[pos] !== ')') {
        var sub = {}, m;
        if (str[pos] === '(') { pos++; sub = group(); if (str[pos] !== ')') throw new Error('paren'); pos++; }
        else { m = /^[A-Z][a-z]?/.exec(str.slice(pos)); if (!m) throw new Error('el'); pos += m[0].length; sub[m[0]] = 1; }
        var n = num();
        Object.keys(sub).forEach(function (k) { c[k] = (c[k] || 0) + sub[k] * n; });
      }
      return c;
    }
    try { var r = group(); return pos === str.length ? r : null; } catch (e) { return null; }
  }
  M.parseGeneric = parse;

  // Returns a list of problems for one deck entry (empty = ok).
  M.deckErrors = function (e) {
    var errs = [];
    ['name', 'chem', 'clue'].forEach(function (k) {
      ['en', 'fi'].forEach(function (l) { if (!e[k] || !e[k][l]) errs.push(e.id + ': missing ' + k + '.' + l); });
    });
    if (!e.formula || !e.formulaDisplay) errs.push(e.id + ': missing formula');
    if (e.network) return errs;
    var sum = {}, net = 0;
    (e.ions || []).forEach(function (i) {
      var c = parse(i.sym), z = charge(i);
      if (!c || isNaN(z)) { errs.push(e.id + ': bad ion ' + i.sym + i.charge); return; }
      net += z * i.n;
      Object.keys(c).forEach(function (k) { sum[k] = (sum[k] || 0) + c[k] * i.n; });
    });
    var f = parse(e.formula || '');
    if (!f) errs.push(e.id + ': bad formula');
    else {
      var ks = Object.keys(f).concat(Object.keys(sum));
      if (ks.some(function (k) { return f[k] !== sum[k]; })) errs.push(e.id + ': formula counts differ from ions');
    }
    if (net !== 0) errs.push(e.id + ': net charge ' + net);
    return errs;
  };
})(Chem.mol);
