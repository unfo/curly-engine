(function (M) {
  var VALENCE = { C: [4], N: [3, 5], O: [2], S: [2, 4, 6], P: [3, 5], Cl: [1] };

  M.GROUP_ORDER = ['carboxylic_acid', 'ester', 'amide', 'aldehyde', 'ketone', 'alcohol',
    'phenol', 'amine', 'ether', 'alkene', 'alkyne', 'aromatic'];
  M.CATEGORIES = ['basic', 'solvent', 'everyday', 'food', 'medicine', 'controlled'];

  function bondSums(mol) {
    var s = mol.atoms.map(function () { return 0; });
    (mol.bonds || []).forEach(function (b) {
      if (s[b.a] !== undefined) s[b.a] += b.o;
      if (s[b.b] !== undefined) s[b.b] += b.o;
    });
    return s;
  }

  // Implicit H per atom; -1 when over-valent or unknown element.
  M.implicitH = function (mol) {
    var sums = bondSums(mol);
    return mol.atoms.map(function (a, k) {
      var vs = VALENCE[a.el];
      if (!vs) return -1;
      for (var i = 0; i < vs.length; i++) if (vs[i] >= sums[k]) return vs[i] - sums[k];
      return -1;
    });
  };

  M.counts = function (mol) {
    var c = {};
    var h = M.implicitH(mol);
    mol.atoms.forEach(function (a, k) {
      c[a.el] = (c[a.el] || 0) + 1;
      if (h[k] > 0) c.H = (c.H || 0) + h[k];
    });
    return c;
  };

  function hill(c) {
    var keys = Object.keys(c).filter(function (k) { return c[k] > 0; });
    var hasC = !!c.C;
    var rest = keys.filter(function (k) { return !(hasC && (k === 'C' || k === 'H')); }).sort();
    var order = hasC ? ['C'].concat(c.H ? ['H'] : [], rest) : rest;
    return order.map(function (k) { return k + (c[k] > 1 ? c[k] : ''); }).join('');
  }

  M.formula = function (mol) { return hill(M.counts(mol)); };
  M.formulaDisplay = function (mol) { return mol.formulaDisplay || mol.formula; };
  M.formulaHtml = function (str) { return String(str).replace(/(\d+)/g, '<sub>$1</sub>'); };
  // Ion markup: {sym,charge} or a string like 'HCO3-' / 'SO4^2-'; digits in sym become subscripts.
  M.ionHtml = function (ion) {
    var sym, ch;
    if (typeof ion === 'string') {
      var m = /^(.*?)(?:\^(\d*))?([+-])$/.exec(ion);
      sym = m ? m[1] : ion; ch = m ? (m[2] || '') + m[3] : '';
    } else { sym = ion.sym; ch = ion.charge || ''; }
    return M.formulaHtml(sym) + (ch ? '<sup>' + ch.replace('-', '\u2212') + '</sup>' : '');
  };

  // Parse a formula string such as "(CH3)2CO" into element counts; null if malformed.
  function parseFormula(str) {
    var pos = 0;
    function group() {
      var c = {};
      while (pos < str.length && str[pos] !== ')') {
        var sub = null, m;
        if (str[pos] === '(') {
          pos++;
          sub = group();
          if (str[pos] !== ')') throw new Error('paren');
          pos++;
        } else {
          m = /^(Cl|C|H|N|O|S|P)/.exec(str.slice(pos));
          if (!m) throw new Error('el');
          pos += m[1].length;
          sub = {}; sub[m[1]] = 1;
        }
        m = /^\d+/.exec(str.slice(pos));
        var n = 1;
        if (m) { n = parseInt(m[0], 10); pos += m[0].length; }
        for (var k in sub) c[k] = (c[k] || 0) + sub[k] * n;
      }
      return c;
    }
    try {
      var r = group();
      return pos === str.length ? r : null;
    } catch (e) { return null; }
  }

  M.neighbors = function (mol) {
    var n = mol.atoms.map(function () { return []; });
    (mol.bonds || []).forEach(function (b) {
      if (n[b.a] && n[b.b]) { n[b.a].push(b.b); n[b.b].push(b.a); }
    });
    return n;
  };

  // Small cycle set: shortest cycle through each bond, deduplicated.
  M.rings = function (mol) {
    var nb = M.neighbors(mol), seen = {}, out = [];
    (mol.bonds || []).forEach(function (b) {
      var prev = {}, queue = [b.a], found = false;
      prev[b.a] = -1;
      while (queue.length && !found) {
        var u = queue.shift();
        for (var i = 0; i < nb[u].length; i++) {
          var v = nb[u][i];
          if (u === b.a && v === b.b) continue;
          if (v in prev) continue;
          prev[v] = u;
          if (v === b.b) { found = true; break; }
          queue.push(v);
        }
      }
      if (!found) return;
      var ring = [], x = b.b;
      while (x !== -1) { ring.push(x); x = prev[x]; }
      var key = ring.slice().sort(function (p, q) { return p - q; }).join(',');
      if (!seen[key]) { seen[key] = true; out.push(ring.reverse()); }
    });
    return out;
  };

  function connected(mol) {
    if (!mol.atoms.length) return false;
    var nb = M.neighbors(mol), seen = { 0: true }, stack = [0], n = 1;
    while (stack.length) {
      nb[stack.pop()].forEach(function (v) {
        if (!seen[v]) { seen[v] = true; n++; stack.push(v); }
      });
    }
    return n === mol.atoms.length;
  }

  function sameCounts(a, b) {
    var ks = Object.keys(a).concat(Object.keys(b));
    return ks.every(function (k) { return (a[k] || 0) === (b[k] || 0); });
  }

  function nonEmptyLang(o) { return !!(o && o.en && o.fi); }

  M.validate = function (mol) {
    var errs = [];
    function err(s) { errs.push(s); }
    if (!mol || typeof mol !== 'object') return { ok: false, errors: ['not an object'] };
    var isGen = /^gen:/.test(mol.id || ''); // generated molecules: ids like gen:chain-4-ane, name/clue may be empty
    if (!mol.id || !(isGen ? /^gen:[a-z0-9_-]+$/ : /^[a-z0-9_]+$/).test(mol.id)) err('bad id');
    if (!isGen && !nonEmptyLang(mol.name)) err('name.en/fi missing');
    if (!isGen && !nonEmptyLang(mol.clue)) err('clue.en/fi missing');
    if (!mol.formula) err('formula missing');
    if (!Array.isArray(mol.atoms) || !mol.atoms.length) { err('atoms missing'); return { ok: false, errors: errs }; }
    if (!Array.isArray(mol.bonds)) { err('bonds missing'); return { ok: false, errors: errs }; }
    var cats = mol.category;
    if (!Array.isArray(cats) || !cats.length) err('category missing');
    else cats.forEach(function (c) { if (M.CATEGORIES.indexOf(c) < 0) err('unknown category ' + c); });
    var controlled = Array.isArray(cats) && cats.indexOf('controlled') >= 0;
    if (controlled !== !!mol.note) err(controlled ? 'controlled needs note' : 'note only allowed for controlled');
    if (mol.note && !nonEmptyLang(mol.note)) err('note.en/fi missing');

    var atomsOk = true;
    mol.atoms.forEach(function (a, k) {
      if (!VALENCE[a.el]) { err('bad element ' + a.el); atomsOk = false; }
      if (a.i !== k) { err('atom index mismatch at ' + k); atomsOk = false; }
    });
    var bondsOk = true, seen = {};
    mol.bonds.forEach(function (b, k) {
      if (!mol.atoms[b.a] || !mol.atoms[b.b] || b.a === b.b) { err('bond ' + k + ' bad atoms'); bondsOk = false; return; }
      if ([1, 2, 3].indexOf(b.o) < 0) { err('bond ' + k + ' bad order'); bondsOk = false; }
      var key = Math.min(b.a, b.b) + '-' + Math.max(b.a, b.b);
      if (seen[key]) { err('duplicate bond ' + key); bondsOk = false; }
      seen[key] = true;
    });
    if (!atomsOk || !bondsOk) return { ok: false, errors: errs };
    if (!connected(mol)) err('graph not connected');

    var h = M.implicitH(mol);
    h.forEach(function (v, k) { if (v < 0) err('over-valent atom ' + k + ' (' + mol.atoms[k].el + ')'); });
    if (h.every(function (v) { return v >= 0; }) && mol.formula && M.formula(mol) !== mol.formula) {
      err('formula mismatch: computed ' + M.formula(mol) + ', declared ' + mol.formula);
    }
    if (mol.formulaDisplay) {
      var pc = parseFormula(mol.formulaDisplay.replace(/[=\u2261]/g, '')), pf = parseFormula(mol.formula || '');
      if (!pc || !pf || !sameCounts(pc, pf)) err('formulaDisplay counts differ from formula');
    }

    // geometry
    function dist(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }
    var okLen = 0;
    mol.bonds.forEach(function (b, k) {
      var d = dist(mol.atoms[b.a], mol.atoms[b.b]);
      if (d < 0.70 || d > 1.35) err('bond ' + k + ' length ' + d.toFixed(2) + ' out of [0.70,1.35]');
      if (d >= 0.85 && d <= 1.20) okLen++;
    });
    if (mol.bonds.length && okLen / mol.bonds.length < 0.95) err('fewer than 95% of bonds in [0.85,1.20]');
    for (var i = 0; i < mol.atoms.length; i++) {
      for (var j = i + 1; j < mol.atoms.length; j++) {
        if (seen[i + '-' + j]) continue;
        var dd = dist(mol.atoms[i], mol.atoms[j]);
        if (dd < 0.60) err('atoms ' + i + ',' + j + ' too close (' + dd.toFixed(2) + ')');
      }
    }

    // groups
    var groups = mol.groups || [];
    groups.forEach(function (g) {
      if (M.GROUP_ORDER.indexOf(g.id) < 0) err('unknown group ' + g.id);
      (g.atoms || []).forEach(function (ai) {
        if (!mol.atoms[ai]) err('group ' + g.id + ' atom ' + ai + ' missing');
      });
    });
    if (Array.isArray(cats) && (cats.indexOf('controlled') >= 0 || cats.indexOf('medicine') >= 0) && !groups.length) {
      err('needs at least one group');
    }
    return { ok: errs.length === 0, errors: errs };
  };

  M.all = function () { return Chem.data.molecules; };
  M.byId = function (id) {
    var l = Chem.data.molecules;
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };
  M.byCategory = function (cat) {
    return Chem.data.molecules.filter(function (m) { return (m.category || []).indexOf(cat) >= 0; });
  };
  M.groupsOf = function (mol) {
    var ids = (mol.groups || []).map(function (g) { return g.id; });
    return M.GROUP_ORDER.filter(function (id) { return ids.indexOf(id) >= 0; });
  };
})(Chem.mol);
