(function (D) {
  var RAD = Math.PI / 180;

  function norm(a) { a = a % 360; return a < 0 ? a + 360 : a; }

  // Angles (degrees) for H atoms around heavy atom i, given angles of existing bonds.
  function chooseAngles(existing, h) {
    var ang = existing.map(norm).sort(function (a, b) { return a - b; });
    var out = [], k;
    function gaps() {
      var g = [];
      for (var j = 0; j < ang.length; j++) {
        var from = ang[j], to = j + 1 < ang.length ? ang[j + 1] : ang[0] + 360;
        g.push({ from: from, size: to - from });
      }
      g.sort(function (a, b) { return b.size - a.size || a.from - b.from; });
      return g;
    }
    var g0 = gaps();
    if (h <= g0.length) {
      for (k = 0; k < h; k++) out.push(norm(g0[k].from + g0[k].size / 2));
      return out;
    }
    for (k = 0; k < h; k++) {
      var g = gaps()[0], a = norm(g.from + g.size / 2);
      out.push(a);
      ang.push(a);
      ang.sort(function (x, y) { return x - y; });
    }
    return out;
  }

  var SINGLE = { 1: [0], 2: [37.5, 142.5], 3: [90, 210, 330], 4: [0, 90, 180, 270] };

  // Returns [{p: parentIndex, x, y}] in bond-length units.
  D._placeHydrogens = function (mol, U, nb, h, hLen) {
    var placed = [];
    function tooClose(x, y) {
      var all = U.concat(placed.map(function (q) { return [q.x, q.y]; }));
      for (var i = 0; i < all.length; i++) {
        var dx = all[i][0] - x, dy = all[i][1] - y;
        if (Math.sqrt(dx * dx + dy * dy) < 0.45) return true;
      }
      return false;
    }
    mol.atoms.forEach(function (a, i) {
      var cnt = h[i];
      if (!(cnt > 0)) return;
      var angles;
      if (!nb[i].length) angles = SINGLE[cnt] || chooseAngles([], cnt);
      else {
        angles = chooseAngles(nb[i].map(function (k) {
          return Math.atan2(U[k][1] - U[i][1], U[k][0] - U[i][0]) / RAD;
        }), cnt);
      }
      angles.forEach(function (ang) {
        var x, y, tries = 0, a2 = ang;
        for (;;) {
          x = U[i][0] + hLen * Math.cos(a2 * RAD);
          y = U[i][1] + hLen * Math.sin(a2 * RAD);
          if (!tooClose(x, y) || tries >= 12) break;
          tries++;
          a2 = ang + 15 * tries;
        }
        placed.push({ p: i, x: x, y: y });
      });
    });
    return placed;
  };
})(Chem.draw);
