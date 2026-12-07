(function () {
  var h = Chem.util.h;
  var GROUPS = ['alcohol', 'aldehyde', 'ketone', 'carboxylic_acid', 'amine', 'ester'];
  var POS_GROUPS = ['alcohol', 'ketone', 'amine'];
  var DEFAULT = { family: 'chain', n: 3, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1 };
  var PRESETS = [
    ['propane', {}],
    ['ethanol', { n: 2, group: 'alcohol' }],
    ['acetone', { n: 3, group: 'ketone', groupPos: 2 }],
    ['cyclohexanol', { family: 'ring', n: 6, group: 'alcohol' }],
    ['ethyl_ethanoate', { n: 2, group: 'ester', esterAlkylN: 2 }]
  ];
  var ROLE_COLOR = { ring: '--accent', stem: '--ink', locant: '--ink-2', alkyl: '--g-ester' };
  // i18n-keys: sandbox.preset.propane, sandbox.preset.ethanol, sandbox.preset.acetone, sandbox.preset.cyclohexanol, sandbox.preset.ethyl_ethanoate
  // i18n-keys: sandbox.sat.ane, sandbox.sat.ene, sandbox.sat.yne, sandbox.family.chain, sandbox.family.ring
  // i18n-keys: sandbox.field.family, sandbox.field.n, sandbox.field.unsat, sandbox.field.unsatPos, sandbox.field.group, sandbox.field.groupPos, sandbox.field.esterAlkylN

  var S = { spec: null, notice: '', explicit: false, active: -1, copied: false };

  function mk(o) { var s = {}, k; for (k in DEFAULT) s[k] = DEFAULT[k]; for (k in o) s[k] = o[k]; return Chem.gen.normalize(s).spec; }
  function copy(s) { var o = {}; for (var k in s) o[k] = s[k]; return o; }

  function groupPosRange(spec) {
    var n = spec.n;
    return spec.group === 'ketone' ? [2, Math.floor((n + 1) / 2)] : [1, Math.ceil(n / 2)];
  }

  function apply(change) {
    var s = copy(S.spec), k;
    for (k in change) s[k] = change[k];
    var r = Chem.gen.normalize(s);
    S.spec = r.spec;
    // report only fields the user did not set themselves
    var auto = r.changed.filter(function (f) { return !(f in change) || change[f] !== r.spec[f]; });
    S.notice = auto.length ? Chem.t('sandbox.adjusted').replace('{fields}', auto.map(function (f) { return Chem.t('sandbox.field.' + f); }).join(', ')) : '';
    S.active = -1;
    S.copied = false;
  }

  function highlightFor(part, roles) {
    var atoms, color;
    switch (part.kind) {
      case 'group': atoms = roles.group; color = '--g-' + part.group; break;
      case 'saturation':
        atoms = roles.unsat.length ? roles.unsat : roles.stem;
        color = part.sat === 'yne' ? '--g-alkyne' : '--g-alkene'; break;
      case 'locant': atoms = roles.unsat.length ? roles.unsat : roles.stem; color = ROLE_COLOR.locant; break;
      case 'alkyl': atoms = roles.alkyl; color = ROLE_COLOR.alkyl; break;
      case 'ring': case 'stem': atoms = roles.stem; color = ROLE_COLOR[part.kind]; break;
      default: return null;
    }
    return atoms && atoms.length ? { atoms: atoms, color: color } : null;
  }

  function groupReason(spec, g) {
    var c = copy(spec);
    c.group = g; c.unsat = 'ane'; c.groupPos = g === 'ketone' ? 2 : 1; c.unsatPos = 1;
    var v = Chem.gen.validate(c);
    return v.ok ? null : v.errors[0];
  }

  function stepper(ctl, label, val, lo, hi, set) {
    var out = h('output', { class: 'val', 'aria-live': 'polite' }, String(val));
    var range = h('input', { type: 'range', min: String(lo), max: String(hi), value: String(val), 'aria-label': label, dataset: { ctl: ctl + '-range' } });
    range.addEventListener('input', function () { set(parseInt(range.value, 10)); });
    return h('fieldset', null, h('legend', null, label),
      h('div', { class: 'sandbox-row' },
        h('button', { type: 'button', 'aria-label': Chem.t('sandbox.less'), dataset: { ctl: ctl + '-minus' }, disabled: val <= lo ? '' : null, onclick: function () { set(val - 1); } }, '−'),
        range, out,
        h('button', { type: 'button', 'aria-label': Chem.t('sandbox.more'), dataset: { ctl: ctl + '-plus' }, disabled: val >= hi ? '' : null, onclick: function () { set(val + 1); } }, '+')));
  }

  function select(ctl, label, options, val, set) {
    var sel = h('select', { 'aria-label': label, dataset: { ctl: ctl } });
    options.forEach(function (o) {
      var op = h('option', { value: o.value, disabled: o.disabled ? '' : null, title: o.title || null }, o.label);
      if (String(o.value) === String(val)) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () { set(sel.value); });
    return h('fieldset', null, h('legend', null, label), sel);
  }

  function range(lo, hi) { var a = []; for (var i = lo; i <= hi; i++) a.push(i); return a; }

  function controls(rerender) {
    var s = S.spec, ring = s.family === 'ring', box = h('div', { class: 'sandbox-controls' });
    function set(o) { return function (v) { apply(o(v)); rerender(); }; }

    var pre = h('div', { class: 'sandbox-presets', role: 'group', 'aria-label': Chem.t('sandbox.presets') });
    PRESETS.forEach(function (p) {
      pre.appendChild(h('button', { type: 'button', dataset: { preset: p[0] }, onclick: function () { S.spec = mk(p[1]); S.notice = ''; S.active = -1; rerender(); } }, Chem.t('sandbox.preset.' + p[0])));
    });
    pre.appendChild(h('button', { type: 'button', class: 'sandbox-random', onclick: function () {
      var all = Chem.gen.allSpecs();
      S.spec = copy(all[Math.floor(Math.random() * all.length)]); S.notice = ''; S.active = -1; rerender();
    } }, Chem.t('sandbox.randomize')));
    box.appendChild(pre);

    box.appendChild(select('family', Chem.t('sandbox.family'), [
      { value: 'chain', label: Chem.t('sandbox.family.chain') }, { value: 'ring', label: Chem.t('sandbox.family.ring') }
    ], s.family, set(function (v) { return { family: v }; })));
    box.appendChild(stepper('n', Chem.t('sandbox.length'), s.n, ring ? 3 : 1, ring ? 8 : 10, set(function (v) { return { n: v }; })));
    box.appendChild(select('unsat', Chem.t('sandbox.sat'), ['ane', 'ene', 'yne'].map(function (u) {
      var bad = ring && u === 'yne';
      return { value: u, label: Chem.t('sandbox.sat.' + u), disabled: bad, title: bad ? Chem.t('err.ring_yne') : null };
    }), s.unsat, set(function (v) { return { unsat: v }; })));
    if (!ring && !s.group && s.unsat !== 'ane' && s.n > 3) {
      box.appendChild(select('unsatPos', Chem.t('sandbox.unsat_pos'), range(1, Math.floor(s.n / 2)).map(function (p) { return { value: p, label: String(p) }; }),
        s.unsatPos, set(function (v) { return { unsatPos: parseInt(v, 10) }; })));
    }
    var opts = [{ value: '', label: Chem.t('sandbox.group.none') }].concat(GROUPS.map(function (g) {
      var why = groupReason(s, g);
      return { value: g, label: Chem.terms.label(Chem.data.groups[g].term, { pair: false }), disabled: !!why && s.group !== g, title: why ? Chem.t(why) : null };
    }));
    box.appendChild(select('group', Chem.t('sandbox.group'), opts, s.group || '', set(function (v) { return { group: v || null }; })));
    if (!ring && POS_GROUPS.indexOf(s.group) >= 0) {
      var r = groupPosRange(s);
      box.appendChild(select('groupPos', Chem.t('sandbox.group_pos'), range(r[0], r[1]).map(function (p) { return { value: p, label: String(p) }; }),
        s.groupPos, set(function (v) { return { groupPos: parseInt(v, 10) }; })));
    }
    if (s.group === 'ester') box.appendChild(stepper('ester', Chem.t('sandbox.ester_alkyl'), s.esterAlkylN, 1, 6, set(function (v) { return { esterAlkylN: v }; })));
    return box;
  }

  function copyName(text, btn) {
    function done() { S.copied = true; btn.textContent = Chem.t('common.copied'); }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
      return;
    }
    var ta = h('textarea', { readonly: '', 'aria-hidden': 'true' });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* select-text fallback */ }
    document.body.removeChild(ta);
    done();
  }

  function output() {
    var s = S.spec, lang = Chem.i18n.lang(), nm = Chem.naming.name(s), b = Chem.gen.build(s);
    var parts = nm[lang].parts, box = h('div', { class: 'sandbox-out' });
    var fig = h('div', { class: 'sandbox-fig' });
    var explain = h('p', { class: 'sandbox-explain', 'aria-live': 'polite' }, Chem.t('sandbox.explain_none'));
    function paintFig(hl) {
      var o = { explicit: S.explicit };
      if (hl) o.highlight = hl;
      fig.innerHTML = Chem.draw.svg(b.mol, o);
    }
    paintFig(null);
    box.appendChild(h('button', { type: 'button', class: 'sandbox-explicit', 'aria-pressed': S.explicit ? 'true' : 'false', onclick: function () {
      S.explicit = !S.explicit; paintFig(S.active >= 0 ? highlightFor(parts[S.active], b.atomRoles) : null);
      this.setAttribute('aria-pressed', S.explicit ? 'true' : 'false');
      this.textContent = Chem.t(S.explicit ? 'common.hide_all_atoms' : 'common.show_all_atoms');
    } }, Chem.t(S.explicit ? 'common.hide_all_atoms' : 'common.show_all_atoms')));
    box.appendChild(fig);
    box.appendChild(Chem.ui.nameSegments(parts, {
      activeIndex: S.active,
      onActive: function (i) {
        if (i === S.active) return;
        S.active = i;
        Array.prototype.forEach.call(box.querySelectorAll('.seg'), function (e) {
          var on = e.dataset.index === String(i);
          e.classList.toggle('active', on);
          e.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        explain.textContent = nm.explain(parts[i])[lang];
        paintFig(highlightFor(parts[i], b.atomRoles));
      }
    }));
    box.appendChild(explain);
    var names = h('div', { class: 'sandbox-names' }, h('p', null, Chem.t('sandbox.names') + ':'));
    ['en', 'fi'].forEach(function (l) {
      names.appendChild(h('p', { class: l === lang ? 'cur' : '', dataset: { lang: l } }, l.toUpperCase() + ' ' + nm[l].full));
    });
    box.appendChild(names);
    var f = h('p', { class: 'sandbox-formula' });
    f.innerHTML = Chem.util.esc(Chem.t('common.formula')) + ': ' + Chem.mol.formulaHtml(b.mol.formula);
    box.appendChild(f);
    if (nm.trivial) box.appendChild(h('p', { class: 'sandbox-trivial' }, Chem.t('sandbox.trivial') + ': ' + (nm.trivial[lang] || nm.trivial.en)));
    var gid = s.group || (s.family === 'ring' ? 'cycloalkane' : s.unsat === 'ene' ? 'alkene' : s.unsat === 'yne' ? 'alkyne' : 'alkane');
    var term = s.group ? Chem.data.groups[s.group].term : gid;
    var gp = h('p', { class: 'sandbox-group' });
    gp.innerHTML = Chem.util.esc(Chem.t('sandbox.group_term')) + ': ' + Chem.terms.html(term);
    box.appendChild(gp);
    var cb = h('button', { type: 'button', class: 'sandbox-copy' }, S.copied ? Chem.t('common.copied') : Chem.t('sandbox.copy'));
    cb.addEventListener('click', function () { copyName(nm[lang].full, cb); });
    box.appendChild(cb);
    return box;
  }

  function render(c, params) {
    if (params && params.spec) { S.spec = Chem.gen.normalize(params.spec).spec; S.notice = ''; S.active = -1; }
    else if (!S.spec) S.spec = mk({});
    function paint() {
      var focus = c.ownerDocument.activeElement, ctl = focus && focus.dataset && focus.dataset.ctl;
      c.textContent = '';
      c.appendChild(h('h2', null, Chem.t('sandbox.title')));
      c.appendChild(h('p', null, Chem.t('sandbox.intro')));
      var left = h('div');
      left.appendChild(controls(paint));
      if (S.notice) left.appendChild(h('p', { class: 'sandbox-notice', role: 'status' }, S.notice));
      c.appendChild(h('div', { class: 'sandbox' }, left, output()));
      if (ctl) { var el = c.querySelector('[data-ctl="' + ctl + '"]'); if (el && !el.disabled) el.focus(); }
    }
    paint();
  }

  Chem.app.registerTab({ id: 'sandbox', labelKey: 'tab.sandbox', render: render });
})();
