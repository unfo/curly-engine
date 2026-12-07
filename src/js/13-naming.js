/* Chem.naming: IUPAC-style names (EN + FI) for generator specs. Pure logic, no DOM. */
Chem.naming = (function () {
  var N = {};

  // ===== TABLE BLOCK: all English / Finnish word material lives here =====
  var STEMS = [
    null,
    { en: 'meth', fi: 'met', alkylEn: 'methyl', alkylFi: 'metyyli' },
    { en: 'eth', fi: 'et', alkylEn: 'ethyl', alkylFi: 'etyyli' },
    { en: 'prop', fi: 'prop', alkylEn: 'propyl', alkylFi: 'propyyli' },
    { en: 'but', fi: 'but', alkylEn: 'butyl', alkylFi: 'butyyli' },
    { en: 'pent', fi: 'pent', alkylEn: 'pentyl', alkylFi: 'pentyyli' },
    { en: 'hex', fi: 'heks', alkylEn: 'hexyl', alkylFi: 'heksyyli' },
    { en: 'hept', fi: 'hept' },
    { en: 'oct', fi: 'okt' },
    { en: 'non', fi: 'non' },
    { en: 'dec', fi: 'dek' }
  ];
  var RING = { en: 'cyclo', fi: 'syklo' };
  // saturation endings: "full" when nothing follows, "link" when a group suffix follows
  var SAT = {
    ane: { en: 'ane', fi: 'aani', enLink: 'an', fiLink: 'an' },
    ene: { en: 'ene', fi: 'eeni' },
    yne: { en: 'yne', fi: 'yyni' }
  };
  // group suffixes: en/fi text appended after the linking "an" (+ locant)
  var SUFFIX = {
    alcohol: { en: 'ol', fi: 'oli' },
    amine: { en: 'amine', fi: 'amiini' },
    ketone: { en: 'one', fi: 'oni' },
    aldehyde: { en: 'al', fi: 'aali' },
    carboxylic_acid: { en: 'oic acid', fi: 'happo', fiLink: 'aani' }, // FI: etaani+happo (no "an" link)
    ester: { en: 'oate', fi: 'oaatti' }
  };
  var TRIVIAL = [
    { f: 'chain', n: 2, unsat: 'ene', en: 'ethylene', fi: null },
    { f: 'chain', n: 2, unsat: 'yne', en: 'acetylene', fi: 'asetyleeni' },
    { f: 'chain', n: 3, group: 'ketone', en: 'acetone', fi: 'asetoni' },
    { f: 'chain', n: 2, group: 'carboxylic_acid', en: 'acetic acid', fi: 'etikkahappo' },
    { f: 'chain', n: 1, group: 'carboxylic_acid', en: 'formic acid', fi: 'muurahaishappo' },
    { f: 'chain', n: 2, group: 'aldehyde', en: 'acetaldehyde', fi: 'asetaldehydi' },
    { f: 'chain', n: 1, group: 'aldehyde', en: 'formaldehyde', fi: 'formaldehydi' },
    { f: 'chain', n: 2, group: 'ester', alkyl: 2, en: 'ethyl acetate', fi: 'etyyliasetaatti' },
    { f: 'chain', n: 2, group: 'ester', alkyl: 1, en: 'methyl acetate', fi: 'metyyliasetaatti' }
  ];
  // ===== end table block =====

  var VOWEL = /^[aeiouyäö]/;

  N.suffixFor = function (group) {
    var s = SUFFIX[group];
    if (!s) return null;
    return { en: '-' + s.en, fi: '-' + s.fi };
  };

  N.stemTable = function () {
    return STEMS.slice(1).map(function (s, i) {
      var o = { n: i + 1, en: s.en, fi: s.fi };
      if (s.alkylEn) { o.alkylEn = s.alkylEn; o.alkylFi = s.alkylFi; }
      return o;
    });
  };

  function build(spec, L) {
    var en = L === 'en', parts = [];
    function P(text, kind, extra) {
      var p = { text: text, kind: kind };
      if (extra) for (var k in extra) p[k] = extra[k];
      parts.push(p);
    }
    var s = spec, st = STEMS[s.n], stem = en ? st.en : st.fi;
    var g = s.group, sat = SAT[s.unsat], isRing = s.family === 'ring';
    var pos = s.groupPos == null ? (g === 'ketone' ? 2 : 1) : s.groupPos;
    var upos = s.unsatPos == null ? 1 : s.unsatPos;

    if (g === 'ester') {
      var al = STEMS[s.esterAlkylN];
      P(en ? al.alkylEn : al.alkylFi, 'alkyl', { n: s.esterAlkylN });
      if (en) P(' ', 'connector');
    }
    if (isRing) {
      var rt = en ? RING.en : RING.fi;
      if (!en && VOWEL.test(stem)) rt += '-';
      P(rt, 'ring');
    }
    P(stem, 'stem', { n: s.n });

    if (!g) {
      var showLoc = !isRing && s.unsat !== 'ane' && s.n >= 4;
      if (showLoc) P('-' + upos + '-', 'locant', { pos: upos });
      P(en ? sat.en : sat.fi, 'saturation', { sat: s.unsat });
      return parts;
    }
    var suf = SUFFIX[g];
    if (g === 'carboxylic_acid') {
      if (en) { P('an', 'saturation', { sat: 'ane' }); P(suf.en, 'group', { group: g }); }
      else { P('aani', 'saturation', { sat: 'ane' }); P(suf.fi, 'group', { group: g }); }
      return parts;
    }
    P('an', 'saturation', { sat: 'ane' });
    var loc = false;
    if (!isRing) {
      if (g === 'alcohol' || g === 'amine') loc = s.n >= 3;
      else if (g === 'ketone') loc = s.n >= 4;
    }
    if (loc) P('-' + pos + '-', 'locant', { pos: pos });
    P(en ? suf.en : suf.fi, 'group', { group: g });
    return parts;
  }

  function join(parts) { return parts.map(function (p) { return p.text; }).join(''); }

  function trivialFor(s) {
    for (var i = 0; i < TRIVIAL.length; i++) {
      var t = TRIVIAL[i];
      if (t.f === s.family && t.n === s.n && (t.unsat || 'ane') === s.unsat && (t.group || null) === (s.group || null) &&
          (t.alkyl == null || t.alkyl === s.esterAlkylN)) return { en: t.en, fi: t.fi };
    }
    return null;
  }

  function fmt(key, vars) {
    var e = Chem.data.ui[key], out = {};
    ['en', 'fi'].forEach(function (l) {
      var s = e ? e[l] : '⟦' + key + '⟧';
      out[l] = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && k in vars ? String(vars[k]) : m; });
    });
    return out;
  }

  // i18n-keys: naming.explain.stem, naming.explain.locant, naming.explain.saturation.ane, naming.explain.saturation.ene, naming.explain.saturation.yne, naming.explain.ring, naming.explain.group, naming.explain.alkyl, naming.explain.connector
  function explain(part) {
    var k = part.kind, v = {}, key = 'naming.explain.' + k;
    if (k === 'stem' || k === 'alkyl') v.n = part.n;
    if (k === 'stem') v.text = part.text;
    if (k === 'locant') v.pos = part.pos;
    if (k === 'saturation') key += '.' + (part.sat || 'ane');
    if (k === 'group') {
      var gd = Chem.data.groups && Chem.data.groups[part.group];
      var t = gd && Chem.data.terms && Chem.data.terms[gd.term];
      var out = fmt(key, {});
      if (t) {
        out.en = out.en.replace('{group}', t.en); out.fi = out.fi.replace('{group}', t.fi);
      }
      return out;
    }
    return fmt(key, v);
  }

  N.name = function (spec) {
    var v = Chem.gen.validate(spec);
    if (!v.ok) return { ok: false, errors: v.errors, en: null, fi: null, trivial: null, explain: explain };
    var pe = build(spec, 'en'), pf = build(spec, 'fi');
    return {
      ok: true, errors: [],
      en: { full: join(pe), parts: pe },
      fi: { full: join(pf), parts: pf },
      trivial: trivialFor(spec),
      explain: explain
    };
  };

  return N;
})();
