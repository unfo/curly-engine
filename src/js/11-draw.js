(function (D) {
  var NS_COLORED = { N: 1, O: 1, S: 1, P: 1, Cl: 1 };

  function f(n) {
    var r = Math.round(n * 100) / 100;
    return String(r === 0 ? 0 : r);
  }
  function esc(s) { return Chem.util.esc(s); }
  function elVar(el) { return 'var(--el-' + (NS_COLORED[el] ? el : 'C') + ')'; }
  function sub(n) { return '<tspan baseline-shift="sub" font-size="75%">' + n + '</tspan>'; }
  function hText(h) { return h > 0 ? 'H' + (h > 1 ? sub(h) : '') : ''; }

  // ---- highlight resolution -------------------------------------------------
  function resolveHighlight(mol, hl) {
    var sets = [];
    if (hl == null || hl === false) return sets;
    function byId(id) {
      var atoms = [];
      (mol.groups || []).forEach(function (g) {
        if (g.id === id) g.atoms.forEach(function (a) { if (atoms.indexOf(a) < 0) atoms.push(a); });
      });
      if (atoms.length) sets.push({ id: id, atoms: atoms, color: '--g-' + id });
    }
    if (typeof hl === 'string') byId(hl);
    else if (Array.isArray(hl)) {
      var raw = [];
      hl.forEach(function (x) { if (typeof x === 'string') byId(x); else if (typeof x === 'number') raw.push(x); });
      if (raw.length) sets.push({ id: 'generic', atoms: raw, color: '--g-generic' });
    } else if (typeof hl === 'object' && hl.atoms) {
      sets.push({ id: 'generic', atoms: hl.atoms.slice(), color: hl.color || '--g-generic' });
    }
    var order = Chem.mol.GROUP_ORDER;
    sets.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
    return sets;
  }

  function blobs(S, sets) {
    return sets.map(function (st) {
      var col = 'var(' + st.color + ')', s = S.s, P = S.P, out = [];
      st.atoms.forEach(function (i) {
        if (P[i]) out.push('<circle cx="' + f(P[i][0]) + '" cy="' + f(P[i][1]) + '" r="' + f(0.42 * s) + '" fill="' + col + '" stroke="none"/>');
      });
      S.mol.bonds.forEach(function (b) {
        if (st.atoms.indexOf(b.a) >= 0 && st.atoms.indexOf(b.b) >= 0) {
          out.push('<line x1="' + f(P[b.a][0]) + '" y1="' + f(P[b.a][1]) + '" x2="' + f(P[b.b][0]) + '" y2="' + f(P[b.b][1]) +
            '" stroke="' + col + '" stroke-width="' + f(0.84 * s) + '" stroke-linecap="round"/>');
        }
      });
      return '<g class="hl" data-group="' + esc(st.id) + '" opacity="0.28" tabindex="-1">' + out.join('') + '</g>';
    }).join('');
  }

  // ---- bonds ----------------------------------------------------------------
  function smallestRing(S, a, b) {
    var best = null;
    S.rings.forEach(function (r) {
      if (r.indexOf(a) >= 0 && r.indexOf(b) >= 0 && (!best || r.length < best.length)) best = r;
    });
    return best;
  }

  function endGap(S, i, other) {
    if (S.ball) return 0;
    var k = S.kind[i], ko = S.kind[other], s = S.s;
    if (k === 'h') return 0.15 * s;
    if (ko === 'h') return (k === 'het' ? 0.2 : 0.16) * s;
    if (k === 'het') return 0.28 * s;
    if (k === 'c') return 0.22 * s;
    return 0;
  }

  function bondSvg(S, b) {
    var A = S.P[b.a], B = S.P[b.b], s = S.s;
    var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    var t0 = endGap(S, b.a, b.b) / len, t1 = 1 - endGap(S, b.b, b.a) / len;
    var offsets = [{ d: 0, t0: t0, t1: t1 }];
    var w = 0.2 * s;
    function side() {
      var heavyA = S.nb[b.a].filter(function (k) { return k !== b.b; });
      var heavyB = S.nb[b.b].filter(function (k) { return k !== b.a; });
      var ring = smallestRing(S, b.a, b.b);
      if (ring) {
        var cx = 0, cy = 0;
        ring.forEach(function (i) { cx += S.P[i][0]; cy += S.P[i][1]; });
        cx /= ring.length; cy /= ring.length;
        return ((cx - A[0]) * nx + (cy - A[1]) * ny) >= 0 ? 1 : -1;
      }
      if (!heavyA.length || !heavyB.length) return 0;
      var pos = 0, neg = 0;
      heavyA.concat(heavyB).forEach(function (k) {
        var v = (S.P[k][0] - A[0]) * nx + (S.P[k][1] - A[1]) * ny;
        if (v > 0) pos++; else neg++;
      });
      return pos === neg ? 0 : (pos > neg ? 1 : -1);
    }
    if (b.o === 2) {
      var sd = side();
      if (sd === 0) offsets = [{ d: -w / 2, t0: t0, t1: t1 }, { d: w / 2, t0: t0, t1: t1 }];
      else offsets.push({ d: sd * w, t0: Math.max(t0, 0.15), t1: Math.min(t1, 0.85) });
    } else if (b.o === 3) {
      offsets = [-0.85, 0, 0.85].map(function (m) { return { d: m * w, t0: t0, t1: t1 }; });
    }
    var lines = offsets.map(function (o) {
      return '<line x1="' + f(A[0] + dx * o.t0 + nx * o.d) + '" y1="' + f(A[1] + dy * o.t0 + ny * o.d) +
        '" x2="' + f(A[0] + dx * o.t1 + nx * o.d) + '" y2="' + f(A[1] + dy * o.t1 + ny * o.d) + '"/>';
    });
    var sw = S.stroke * s / 40;
    var col = S.ball ? 'var(--ink-2)' : 'var(--ink)';
    return '<g class="bond" data-a="' + b.a + '" data-b="' + b.b + '" data-o="' + b.o + '" stroke="' + col +
      '" stroke-width="' + f(sw) + '" stroke-linecap="round" fill="none">' + lines.join('') + '</g>';
  }

  // ---- labels ---------------------------------------------------------------
  function textEl(cls, i, x, y, fs, anchor, fill, inner, extra) {
    return '<text class="' + cls + '" data-i="' + i + '"' + (extra || '') + ' x="' + f(x) + '" y="' + f(y + 0.35 * fs) +
      '" font-size="' + f(fs) + '" text-anchor="' + anchor + '" fill="' + fill + '" font-weight="600">' + inner + '</text>';
  }

  function labelSvg(S, i) {
    var a = S.mol.atoms[i], P = S.P[i], s = S.s, h = S.h[i] > 0 ? S.h[i] : 0;
    var cls = 'atom el-' + a.el;
    if (S.explicit) {
      if (a.el === 'C') return textEl(cls, i, P[0], P[1], 0.36 * s, 'middle', 'var(--ink-2)', 'C');
      return textEl(cls, i, P[0], P[1], 0.46 * s, 'middle', elVar(a.el), esc(a.el));
    }
    var fs = 0.46 * s, fill = elVar(a.el), letter = esc(a.el);
    if (S.single) {
      var hf = a.el === 'O' || a.el === 'Cl';
      return textEl(cls, i, P[0], P[1], fs, 'middle', fill, hf ? hText(h) + letter : letter + hText(h));
    }
    if (!h) return textEl(cls, i, P[0], P[1], fs, 'middle', fill, letter);
    var lw = (letter.length > 1 ? 0.9 : 0.65) * fs / 2;
    return S.hFirst[i]
      ? textEl(cls, i, P[0] + lw, P[1], fs, 'end', fill, hText(h) + letter)
      : textEl(cls, i, P[0] - lw, P[1], fs, 'start', fill, letter + hText(h));
  }

  function hAtomSvg(S, k) {
    var h = S.hat[k], fs = 0.34 * S.s;
    return textEl('hatom', h.p, h.x, h.y, fs, 'middle', 'var(--ink-2)', 'H', ' data-p="' + h.p + '"');
  }

  // ---- scene ----------------------------------------------------------------
  function buildScene(mol, o) {
    var s = o.scale, n = mol.atoms.length;
    var nb = Chem.mol.neighbors(mol);
    var ball = o.style === 'ball';
    var explicit = o.explicit || ball;
    var single = n === 1;
    var h = Chem.mol.implicitH(mol);
    var U = mol.atoms.map(function (a) { return [a.x, a.y]; });
    var hatU = explicit ? D._placeHydrogens(mol, U, nb, h, ball ? 0.8 : 0.55) : [];
    var kind = mol.atoms.map(function (a) {
      if (ball) return 'ball';
      if (explicit) return a.el === 'C' ? 'c' : 'het';
      return (a.el === 'C' && !single) ? 'none' : 'het';
    });
    var hFirst = mol.atoms.map(function (a, i) {
      if (!nb[i].length) return false;
      var mx = 0;
      nb[i].forEach(function (k) { mx += U[k][0]; });
      return mx / nb[i].length > U[i][0] + 1e-6;
    });
    // bounding box in bond-length units
    var minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    function ext(x, y, l, r) {
      minx = Math.min(minx, x - l); maxx = Math.max(maxx, x + r);
      miny = Math.min(miny, y - 0.3); maxy = Math.max(maxy, y + 0.3);
    }
    mol.atoms.forEach(function (a, i) {
      var l = 0.3, r = 0.3;
      if (!explicit && kind[i] === 'het' && h[i] > 0) {
        if (single) { l = r = 0.9; } else if (hFirst[i]) l = 0.9; else r = 0.9;
      }
      ext(U[i][0], U[i][1], l, r);
    });
    hatU.forEach(function (p) { ext(p.x, p.y, 0.25, 0.25); });
    if (maxx - minx < 1.6) { var c = (minx + maxx) / 2; minx = c - 0.8; maxx = c + 0.8; }
    var pad = o.padding;
    var tx = function (x) { return (x - minx + pad) * s; }, ty = function (y) { return (y - miny + pad) * s; };
    return {
      mol: mol, s: s, ball: ball, explicit: explicit, single: single, kind: kind, hFirst: hFirst,
      nb: nb, h: h, stroke: o.stroke, rings: Chem.mol.rings(mol),
      P: U.map(function (p) { return [tx(p[0]), ty(p[1])]; }),
      hat: hatU.map(function (p) { return { p: p.p, x: tx(p.x), y: ty(p.y) }; }),
      W: (maxx - minx + 2 * pad) * s, H: (maxy - miny + 2 * pad) * s
    };
  }

  D.svg = function (mol, opts) {
    var o = {
      explicit: false, highlight: null, dim: false, scale: 40, padding: 0.9, stroke: 2,
      style: 'skeletal', title: null, labelAtoms: false
    };
    Object.keys(opts || {}).forEach(function (k) { if (opts[k] !== undefined) o[k] = opts[k]; });
    var S = buildScene(mol, o);
    var sets = resolveHighlight(mol, o.highlight);
    var lit = {};
    sets.forEach(function (st) { st.atoms.forEach(function (i) { lit[i] = true; }); });
    var dimOn = o.dim && sets.length > 0;
    var litEls = [], dimEls = [];
    function put(str, inLit) { (dimOn && !inLit ? dimEls : litEls).push(str); }

    mol.bonds.forEach(function (b) { put(bondSvg(S, b), lit[b.a] && lit[b.b]); });
    S.hat.forEach(function (h, k) {
      var key = 'h' + k; // H bonds belong to their parent atom
      S.P[key] = [h.x, h.y]; S.nb[key] = []; S.kind[key] = 'h';
      put(bondSvg(S, { a: h.p, b: key, o: 1 }), lit[h.p]);
    });
    if (S.ball) D._ballAtoms(S).forEach(function (e) { put(e.str, lit[e.i]); });
    else {
      mol.atoms.forEach(function (a, i) {
        if (S.kind[i] !== 'none') put(labelSvg(S, i), lit[i]);
      });
      S.hat.forEach(function (h, k) { put(hAtomSvg(S, k), lit[h.p]); });
    }
    if (o.labelAtoms) {
      mol.atoms.forEach(function (a, i) {
        put('<text class="idx" x="' + f(S.P[i][0] + 0.18 * S.s) + '" y="' + f(S.P[i][1] - 0.18 * S.s) +
          '" font-size="' + f(0.22 * S.s) + '" fill="var(--ink-2)">' + i + '</text>', lit[i]);
      });
    }
    var title = o.title != null ? o.title : Chem.pick(mol.name);
    var body = (dimOn ? '<g class="dimmed" opacity="0.35">' + dimEls.join('') + '</g>' : '') + litEls.join('');
    return '<svg class="mol" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(S.W) + ' ' + f(S.H) +
      '" width="100%" style="max-width:' + f(S.W) + 'px" role="img"><title>' + esc(title) + '</title>' +
      blobs(S, sets) + body + '</svg>';
  };
})(Chem.draw);
