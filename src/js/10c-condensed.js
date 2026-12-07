/* Condensed structural formula (CH3COOH) for acyclic molecules. Chem.mol.condensed(mol) -> string|null */
(function () {
  var M = Chem.mol;
  var BOND = { 2: '=', 3: '≡' };

  M.condensed = function (mol) {
    if (!mol.atoms.length || !mol.bonds.length || M.rings(mol).length) return null;
    var H = M.implicitH(mol), adj = mol.atoms.map(function () { return []; });
    mol.bonds.forEach(function (b) {
      adj[b.a].push({ j: b.b, o: b.o || 1 });
      adj[b.b].push({ j: b.a, o: b.o || 1 });
    });
    var roots = [];
    mol.atoms.forEach(function (a, i) { if (a.el === 'C' && adj[i].length === 1) roots.push(i); });
    if (!roots.length) return null;

    function size(i, p) {
      return adj[i].reduce(function (s, e) { return e.j === p ? s : s + size(e.j, i); }, 1);
    }
    function node(i, p) {
      var a = mol.atoms[i], kids = adj[i].filter(function (e) { return e.j !== p; }), carbonyl = '';
      if (a.el === 'C') {
        for (var k = 0; k < kids.length; k++) {
          var e = kids[k];
          if (e.o === 2 && mol.atoms[e.j].el === 'O' && adj[e.j].length === 1) { carbonyl = 'O'; kids.splice(k, 1); break; }
        }
      }
      var text = a.el + (H[i] > 0 ? 'H' + (H[i] > 1 ? H[i] : '') : '') + carbonyl;
      kids.sort(function (x, y) { return size(x.j, i) - size(y.j, i); });
      kids.forEach(function (e, idx) {
        var s = (BOND[e.o] || '') + node(e.j, i);
        text += idx === kids.length - 1 ? s : '(' + s + ')';
      });
      return text;
    }
    // Prefer the acyl end first (CH3COOCH2CH3, not CH3CH2OCOCH3).
    var all = roots.map(function (r) { return node(r, -1); });
    return all.filter(function (t) { return t.indexOf('OCO') < 0; })[0] || all[0];
  };

  // {cond, formula}: condensed form only when it differs from the plain Hill formula.
  M.formulaBoth = function (mol) {
    var cond = mol.formulaDisplay && mol.formulaDisplay !== mol.formula ? mol.formulaDisplay : M.condensed(mol);
    var f = M.formulaHtml(mol.formula);
    return cond && cond !== mol.formula ? M.formulaHtml(cond) + ' (' + f + ')' : f;
  };
})();
