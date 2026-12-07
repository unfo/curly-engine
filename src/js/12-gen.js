(function (G) {
  var C30 = Math.cos(Math.PI / 6);
  var GROUPS = ['alcohol', 'aldehyde', 'ketone', 'carboxylic_acid', 'amine', 'ester'];
  var RING_GROUPS = ['alcohol', 'ketone', 'amine'];
  var POS_GROUPS = ['alcohol', 'ketone', 'amine'];
  var UNSAT = ['ane', 'ene', 'yne'];

  function isInt(v) { return typeof v === 'number' && v === Math.floor(v); }
  function maxPos(group, n) { return group === 'ketone' ? Math.floor((n + 1) / 2) : Math.ceil(n / 2); }
  function pos(spec) { return spec.groupPos == null ? (spec.group === 'ketone' ? 2 : 1) : spec.groupPos; }
  function upos(spec) { return spec.unsatPos == null ? 1 : spec.unsatPos; }

  G.validate = function (spec) {
    var e = [], s = spec || {}, n = s.n, ring = s.family === 'ring';
    function add(k) { if (e.indexOf(k) < 0) e.push(k); }
    if (s.family !== 'chain' && !ring) add('err.chain_len');
    if (UNSAT.indexOf(s.unsat) < 0) add('err.ene_pos');
    if (s.group != null && GROUPS.indexOf(s.group) < 0) add('err.ring_group');
    if (e.length) return { ok: false, errors: e };
    if (ring) {
      if (!isInt(n) || n < 3 || n > 8) add('err.ring_size');
      if (s.unsat === 'yne') add('err.ring_yne');
      if (s.group && RING_GROUPS.indexOf(s.group) < 0) add('err.ring_group');
    } else if (!isInt(n) || n < 1 || n > 10) add('err.chain_len');
    if (s.group && s.unsat !== 'ane') add('err.ene_with_group');
    if (!ring && isInt(n) && n >= 1) {
      if (s.group === 'ketone') {
        if (n < 3) add('err.ketone_n');
        else if (!isInt(pos(s)) || pos(s) < 2 || pos(s) > maxPos('ketone', n)) add('err.ketone_pos');
      }
      if (s.group === 'alcohol' || s.group === 'amine') {
        if (!isInt(pos(s)) || pos(s) < 1 || pos(s) > maxPos(s.group, n)) add('err.alcohol_pos');
      }
      if (s.group === 'ester' && (!isInt(s.esterAlkylN) || s.esterAlkylN < 1 || s.esterAlkylN > 6)) add('err.ester_alkyl');
      if (!s.group && s.unsat !== 'ane') {
        if (n < 2) add('err.ene_pos');
        else if (n > 3 && (!isInt(upos(s)) || upos(s) < 1 || upos(s) > Math.floor(n / 2))) add('err.ene_pos');
      }
    }
    return { ok: e.length === 0, errors: e };
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  G.normalize = function (spec) {
    var s = {}, k, changed = [];
    for (k in spec) s[k] = spec[k];
    function set(f, v) { if (s[f] !== v) { s[f] = v; if (changed.indexOf(f) < 0) changed.push(f); } }
    if (s.family !== 'ring') set('family', 'chain');
    var ring = s.family === 'ring';
    if (UNSAT.indexOf(s.unsat) < 0) set('unsat', 'ane');
    if (s.group == null || GROUPS.indexOf(s.group) < 0) set('group', null);
    if (ring && s.unsat === 'yne') set('unsat', 'ene');
    if (ring && s.group && RING_GROUPS.indexOf(s.group) < 0) set('group', null);
    if (s.group && s.unsat !== 'ane') set('unsat', 'ane');
    var n = isInt(s.n) ? s.n : (ring ? 6 : 1);
    n = ring ? clamp(n, 3, 8) : clamp(n, 1, 10);
    if (!ring) {
      if (s.group === 'ketone') n = Math.max(n, 3);
      if (!s.group && s.unsat !== 'ane') n = Math.max(n, 2);
    }
    set('n', n);
    if (!ring) {
      if (POS_GROUPS.indexOf(s.group) >= 0) {
        var lo = s.group === 'ketone' ? 2 : 1;
        set('groupPos', clamp(isInt(pos(s)) ? pos(s) : lo, lo, maxPos(s.group, n)));
      }
      if (!s.group && s.unsat !== 'ane' && n > 3) set('unsatPos', clamp(isInt(upos(s)) ? upos(s) : 1, 1, Math.floor(n / 2)));
      if (s.group === 'ester') set('esterAlkylN', clamp(isInt(s.esterAlkylN) ? s.esterAlkylN : 1, 1, 6));
    }
    return { spec: s, changed: changed };
  };

  function eff(s) {
    var ring = s.family === 'ring';
    return {
      up: (!ring && !s.group && s.unsat !== 'ane' && s.n > 3) ? upos(s) : 1,
      gp: (!ring && POS_GROUPS.indexOf(s.group) >= 0) ? pos(s) : 1,
      ea: s.group === 'ester' ? s.esterAlkylN : 1
    };
  }

  function canon(s) {
    var f = eff(s);
    return { family: s.family, n: s.n, unsat: s.unsat, unsatPos: f.up, group: s.group || null, groupPos: f.gp, esterAlkylN: f.ea };
  }

  G.key = function (spec) {
    var s = canon(spec), p = [s.family, s.n, s.unsat];
    if (!s.group && s.family === 'chain' && s.unsat !== 'ane' && s.n > 3) p.push(s.unsatPos);
    if (s.group) {
      p.push(s.group.replace(/_/g, ''));
      if (s.family === 'chain' && POS_GROUPS.indexOf(s.group) >= 0) p.push(s.groupPos);
      if (s.group === 'ester') p.push(s.esterAlkylN);
    }
    return 'gen:' + p.join('-');
  };

  G.allSpecs = function () {
    var out = [], seen = {};
    ['chain', 'ring'].forEach(function (fam) {
      var lo = fam === 'ring' ? 3 : 1, hi = fam === 'ring' ? 8 : 10;
      for (var n = lo; n <= hi; n++) {
        UNSAT.forEach(function (u) {
          [null].concat(GROUPS).forEach(function (g) {
            for (var p = 1; p <= 10; p++) {
              for (var a = 1; a <= (g === 'ester' ? 6 : 1); a++) {
                var c = canon({ family: fam, n: n, unsat: u, unsatPos: g ? 1 : p, group: g, groupPos: g ? p : 1, esterAlkylN: a });
                if (!G.validate(c).ok) continue;
                var k = G.key(c);
                if (seen[k]) continue;
                seen[k] = true;
                out.push(c);
              }
            }
          });
        });
      }
    });
    return out;
  };

  function round(v) { return Math.round(v * 1e9) / 1e9; }

  // Throws on an invalid spec: callers should validate or normalize first.
  G.build = function (spec) {
    var v = G.validate(spec);
    if (!v.ok) throw new Error('invalid spec: ' + v.errors.join(','));
    var s = canon(spec), ring = s.family === 'ring';
    var atoms = [], bonds = [], roles = { stem: [], alkyl: [], group: [], unsat: [] };
    function add(el, x, y) { atoms.push({ i: atoms.length, el: el, x: round(x), y: round(y) }); return atoms.length - 1; }
    function bond(a, b, o) { bonds.push({ a: a, b: b, o: o }); }
    function outward(i) {
      var sx = 0, sy = 0;
      bonds.forEach(function (b) {
        var j = b.a === i ? b.b : (b.b === i ? b.a : -1);
        if (j < 0) return;
        var dx = atoms[j].x - atoms[i].x, dy = atoms[j].y - atoms[i].y, d = Math.hypot(dx, dy);
        sx += dx / d; sy += dy / d;
      });
      var d2 = Math.hypot(sx, sy);
      return d2 < 1e-9 ? [0, -1] : [-sx / d2, -sy / d2];
    }
    // Chain carbons: substituent up for even index, down for odd (zigzag outside). Rings: outward bisector.
    function sub(i, el, order, dir) {
      var d = dir || (ring ? outward(i) : [0, atoms[i].y > 0.25 ? 1 : -1]);
      var j = add(el, atoms[i].x + d[0], atoms[i].y + d[1]);
      bond(i, j, order);
      return j;
    }

    var groups = [], g = s.group, cs = [], k;
    if (ring) {
      var R = 1 / (2 * Math.sin(Math.PI / s.n));
      for (k = 0; k < s.n; k++) {
        var ang = -Math.PI / 2 + k * 2 * Math.PI / s.n;
        cs.push(add('C', R * Math.cos(ang), R * Math.sin(ang)));
      }
      for (k = 0; k < s.n; k++) bond(cs[k], cs[(k + 1) % s.n], (s.unsat === 'ene' && k === 0) ? 2 : 1);
      roles.stem = cs.slice();
      if (s.unsat === 'ene') { roles.unsat = [cs[0], cs[1]]; groups.push({ id: 'alkene', atoms: [cs[0], cs[1]] }); }
    } else {
      var total = s.n + (g === 'ester' ? 1 + s.esterAlkylN : 0), path = [];
      for (k = 0; k < total; k++) {
        path.push(add(g === 'ester' && k === s.n ? 'O' : 'C', k * C30, k % 2 ? 0.5 : 0));
        if (k) bond(path[k - 1], path[k], 1);
      }
      cs = path.slice(0, s.n);
      roles.stem = cs.slice();
      if (g === 'ester') roles.alkyl = path.slice(s.n + 1);
      if (s.unsat !== 'ane') {
        var u = s.n > 3 ? s.unsatPos - 1 : 0;
        bonds[u].o = s.unsat === 'ene' ? 2 : 3; // bond k joins path[k] and path[k+1]
        roles.unsat = [cs[u], cs[u + 1]];
        groups.push({ id: s.unsat === 'ene' ? 'alkene' : 'alkyne', atoms: [cs[u], cs[u + 1]] });
      }
    }
    var c = cs[ring ? 0 : s.groupPos - 1], x;
    if (g === 'alcohol') { x = sub(c, 'O', 1); roles.group = [x]; groups.push({ id: g, atoms: [c, x] }); }
    else if (g === 'amine') { x = sub(c, 'N', 1); roles.group = [x]; groups.push({ id: g, atoms: [x] }); }
    else if (g === 'ketone' || g === 'aldehyde') {
      x = sub(c, 'O', 2); roles.group = [c, x]; groups.push({ id: g, atoms: [c, x] });
    } else if (g === 'carboxylic_acid') {
      var o1 = sub(c, 'O', 2, [0, -1]), o2 = sub(c, 'O', 1, [-C30, 0.5]);
      roles.group = [c, o1, o2]; groups.push({ id: g, atoms: [c, o1, o2] });
    } else if (g === 'ester') {
      var c0 = cs[s.n - 1], eo = sub(c0, 'O', 2), oe = cs[s.n - 1] + 1;
      roles.group = [c0, eo, oe]; groups.push({ id: g, atoms: [c0, eo, oe] });
    }
    var mol = {
      id: G.key(s), category: ['basic'], difficulty: 2, name: { en: '', fi: '' },
      formula: '', atoms: atoms, bonds: bonds, groups: groups, clue: { en: '', fi: '' }
    };
    mol.formula = Chem.mol.formula(mol);
    var cond = Chem.mol.condensed && Chem.mol.condensed(mol);
    if (cond && cond !== mol.formula) mol.formulaDisplay = cond;
    if (Chem.naming && Chem.naming.name) {
      var nm = Chem.naming.name(s);
      if (nm && nm.ok) mol.name = { en: nm.en.full, fi: nm.fi.full };
    }
    return { mol: mol, atomRoles: roles };
  };
})(Chem.gen);
