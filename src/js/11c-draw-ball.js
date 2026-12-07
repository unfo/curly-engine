(function (D) {
  var ELS = ['C', 'H', 'N', 'O', 'S', 'P', 'Cl'];

  function fillVar(el) { return 'var(--el-' + (ELS.indexOf(el) >= 0 ? el : 'C') + ')'; }

  function circle(cls, el, i, x, y, r, extra) {
    return '<circle class="' + cls + '" data-i="' + i + '"' + (extra || '') + ' cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) +
      '" r="' + r.toFixed(2) + '" fill="' + fillVar(el) + '" stroke="var(--ink-2)" stroke-width="1"/>';
  }

  // Filled circles for ball style: [{i: atomIndex (parent for H), str}]
  D._ballAtoms = function (S) {
    var out = [];
    S.mol.atoms.forEach(function (a, i) {
      out.push({ i: i, str: circle('atom el-' + a.el, a.el, i, S.P[i][0], S.P[i][1], 0.30 * S.s) });
    });
    S.hat.forEach(function (h) {
      out.push({ i: h.p, str: circle('hatom el-H', 'H', h.p, h.x, h.y, 0.19 * S.s, ' data-p="' + h.p + '"') });
    });
    return out;
  };

  // Small colored chips for the elements present (H included when the molecule has any).
  D.legend = function (mol) {
    var c = Chem.mol.counts(mol);
    var chips = ELS.filter(function (el) { return c[el] > 0; }).map(function (el) {
      return '<span class="chip" data-el="' + el + '"><i class="dot" style="background:var(--el-' + el + ')"></i>' + el + '</span>';
    });
    return '<span class="legend">' + chips.join('') + '</span>';
  };
})(Chem.draw);
