(function () {
  var h = Chem.util.h;
  var SPEC = {
    ethane: { family: 'chain', n: 2, unsat: 'ane', group: null },
    ethene: { family: 'chain', n: 2, unsat: 'ene', group: null },
    ethyne: { family: 'chain', n: 2, unsat: 'yne', group: null }
  };
  var PICK = ['ethanol', 'acetic_acid', 'benzene', 'aspirin'];
  var PH = [['lemon', 2, 0], ['vinegar', 3, 1], ['water', 7, 0], ['soda', 8.5, 1], ['ammonia', 11, 0]];
  // i18n-keys: basics.s1.title, basics.s1.body, basics.s2.title, basics.s2.body, basics.s3.title, basics.s3.body
  // i18n-keys: basics.s4.title, basics.s4.body, basics.s5.title, basics.s5.body, basics.s6.title, basics.s6.body
  // i18n-keys: basics.s7.title, basics.s7.body, basics.ph.lemon, basics.ph.vinegar, basics.ph.water, basics.ph.soda, basics.ph.ammonia
  // i18n-keys: basics.s8.title, basics.s8.body, basics.s8.pick, basics.s8.count, basics.s8.formula, basics.s8.ball, basics.s8.skeletal
  // i18n-keys: basics.s6.f_mol, basics.s6.f_struct, basics.s6.f_skel

  function md(tag, key) { var el = h(tag); el.innerHTML = Chem.markup(Chem.t(key)); return el; }
  function fig(mol, opts) {
    var f = h('figure');
    f.innerHTML = Chem.draw.svg(mol, opts) + '<figcaption>' + Chem.util.esc(Chem.pick(mol.name)) + '</figcaption>';
    return f;
  }
  function svgBox(w, hgt, inner) {
    var d = h('div');
    d.innerHTML = '<svg class="mini" viewBox="0 0 ' + w + ' ' + hgt + '" role="img" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
    return d;
  }
  function card(title, open, body) {
    var d = h('details', { class: 'basics-card', open: open });
    d.appendChild(h('summary', { html: null }));
    d.firstChild.innerHTML = Chem.markup(Chem.t(title));
    body.forEach(function (b) { d.appendChild(b); });
    return d;
  }
  function gen(id) { return Chem.gen.build(SPEC[id]).mol; }

  function valenceTable() {
    var rows = [['H', 1], ['C', 4], ['N', 3], ['O', 2]];
    var t = h('table', { class: 'basics-valence' }, h('tr', null, rows.map(function (r) { return h('th', null, r[0]); })),
      h('tr', null, rows.map(function (r) { return h('td', null, String(r[1])); })));
    return h('div', null, t, h('small', null, Chem.t('basics.s1.valence')));
  }

  function covalentSvg() {
    var pair = Chem.t('basics.s2.pair');
    return svgBox(300, 90,
      '<g text-anchor="middle"><circle cx="40" cy="30" r="14" fill="none" stroke="var(--ink-2)"/><circle cx="90" cy="30" r="14" fill="none" stroke="var(--ink-2)"/>' +
      '<text x="40" y="35">H</text><text x="90" y="35">H</text>' +
      '<circle cx="65" cy="26" r="2.5" fill="var(--accent)"/><circle cx="65" cy="34" r="2.5" fill="var(--accent)"/>' +
      '<text x="65" y="75" font-size="12">' + Chem.util.esc(pair) + '</text></g>' +
      '<g text-anchor="middle"><circle cx="230" cy="40" r="14" fill="none" stroke="var(--ink-2)"/><text x="230" y="45">C</text>' +
      '<text x="230" y="8">H</text><text x="230" y="84">H</text><text x="170" y="45">H</text><text x="290" y="45">H</text>' +
      '<circle cx="226" cy="22" r="2.5" fill="var(--accent)"/><circle cx="234" cy="22" r="2.5" fill="var(--accent)"/>' +
      '<circle cx="226" cy="58" r="2.5" fill="var(--accent)"/><circle cx="234" cy="58" r="2.5" fill="var(--accent)"/>' +
      '<circle cx="204" cy="36" r="2.5" fill="var(--accent)"/><circle cx="204" cy="44" r="2.5" fill="var(--accent)"/>' +
      '<circle cx="256" cy="36" r="2.5" fill="var(--accent)"/><circle cx="256" cy="44" r="2.5" fill="var(--accent)"/></g>');
  }

  function ionicSvg() {
    return svgBox(300, 80,
      '<g text-anchor="middle"><circle cx="50" cy="40" r="24" fill="none" stroke="var(--ink-2)"/><text x="50" y="45">Na⁺</text>' +
      '<circle cx="250" cy="40" r="26" fill="none" stroke="var(--ink-2)"/><text x="250" y="45">Cl⁻</text>' +
      '<line x1="200" y1="40" x2="95" y2="40" stroke="var(--accent)" stroke-width="2"/>' +
      '<path d="M95 40 l10 -6 v12 z" fill="var(--accent)"/>' +
      '<circle cx="150" cy="30" r="2.5" fill="var(--accent)"/><text x="150" y="22" font-size="12">' + Chem.util.esc(Chem.t('basics.s3.electron')) + '</text></g>');
  }

  function phStrip() {
    var x0 = 20, w = 280, out = '<defs><linearGradient id="phg" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" style="stop-color:var(--bad)"/><stop offset=".35" style="stop-color:var(--g-ketone)"/>' +
      '<stop offset=".5" style="stop-color:var(--good)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient></defs>' +
      '<rect x="' + x0 + '" y="50" width="' + w + '" height="14" rx="3" fill="url(#phg)"/><g text-anchor="middle">';
    for (var i = 0; i <= 14; i += 2) out += '<text x="' + (x0 + i * w / 14) + '" y="80" font-size="11">' + i + '</text>';
    PH.forEach(function (p) {
      var x = x0 + p[1] * w / 14, y = p[2] ? 12 : 30;
      out += '<line x1="' + x + '" y1="' + (y + 4) + '" x2="' + x + '" y2="50" stroke="var(--ink)"/>' +
        '<text x="' + x + '" y="' + y + '" font-size="11">' + Chem.util.esc(Chem.t('basics.ph.' + p[0])) + '</text>';
    });
    out += '</g>';
    var box = svgBox(320, 96, out);
    box.appendChild(h('small', null, Chem.t('common.approx')));
    return box;
  }

  function sec6() {
    var wrap = h('div'), view = h('div'), cur = 'ethanol', explicit = false;
    function draw() {
      var m = Chem.mol.byId(cur);
      view.textContent = '';
      view.appendChild(fig(m, { explicit: explicit }));
    }
    var sel = h('select', { 'aria-label': Chem.t('basics.s6.pick'), onchange: function () { cur = sel.value; draw(); } },
      PICK.map(function (id) { return h('option', { value: id }, Chem.pick(Chem.mol.byId(id).name)); }));
    var cb = h('input', { type: 'checkbox', onchange: function () { explicit = cb.checked; draw(); } });
    wrap.appendChild(h('div', null, sel, ' ', h('label', null, cb, ' ', Chem.t('common.show_all_atoms'))));
    wrap.appendChild(view);
    draw();
    wrap.appendChild(h('ol', null, h('li', null, Chem.t('basics.s6.rule1')), h('li', null, Chem.t('basics.s6.rule2')), h('li', null, Chem.t('basics.s6.rule3'))));
    var et = Chem.mol.byId('ethanol');
    var cols = h('div', { class: 'basics-row' });
    [['basics.s6.f_mol', Chem.mol.formulaHtml(et.formula)], ['basics.s6.f_struct', 'CH<sub>3</sub>–CH<sub>2</sub>–OH'], ['basics.s6.f_skel', Chem.draw.svg(et)]].forEach(function (c) {
      var f = h('figure', { class: 'basics-formula' });
      f.innerHTML = c[1] + '<figcaption>' + Chem.markup(Chem.t(c[0])) + '</figcaption>';
      cols.appendChild(f);
    });
    wrap.appendChild(cols);
    return wrap;
  }

  function sec8() {
    var ids = ['methanol', 'carbon_dioxide', 'ethanol', 'acetic_acid', 'phosphoric_acid'];
    var wrap = h('div'), view = h('div', { class: 'basics-count' }), cur = ids[0], style = 'ball';
    function draw() {
      var m = Chem.mol.byId(cur), c = Chem.mol.counts(m);
      var line = Chem.quiz.countsText(c);
      view.innerHTML = Chem.draw.svg(m, { style: style }) + (style === 'ball' ? Chem.draw.legend(m) : '') +
        '<p class="basics-countline"><strong>' + Chem.util.esc(Chem.t('basics.s8.count')) + ':</strong> ' + Chem.util.esc(line) + '</p>' +
        '<p class="basics-formulaline"><strong>' + Chem.util.esc(Chem.t('basics.s8.formula')) + ':</strong> ' + Chem.mol.formulaHtml(Chem.mol.formulaDisplay(m)) + '</p>';
      tg.textContent = Chem.t(style === 'ball' ? 'basics.s8.skeletal' : 'basics.s8.ball');
    }
    var sel = h('select', { 'aria-label': Chem.t('basics.s8.pick'), onchange: function () { cur = sel.value; draw(); } },
      ids.map(function (id) { return h('option', { value: id }, Chem.pick(Chem.mol.byId(id).name)); }));
    var tg = h('button', { type: 'button', class: 'basics-toggle', onclick: function () { style = style === 'ball' ? 'skeletal' : 'ball'; draw(); } });
    wrap.appendChild(h('div', null, sel, ' ', tg));
    wrap.appendChild(view);
    draw();
    return wrap;
  }

  function pairRow(ids) {
    var row = h('div', { class: 'basics-row' });
    ids.forEach(function (id) {
      var m = Chem.mol.byId(id), f = fig(m);
      var c = h('div', { class: 'basics-formula' });
      c.innerHTML = Chem.mol.formulaHtml(m.formula);
      f.appendChild(c);
      row.appendChild(f);
    });
    return row;
  }

  function render(c) {
    var root = h('div', { class: 'basics' });
    root.appendChild(card('basics.s1.title', true, [md('p', 'basics.s1.body'), valenceTable()]));
    root.appendChild(card('basics.s2.title', false, [md('p', 'basics.s2.body'), covalentSvg()]));
    root.appendChild(card('basics.s3.title', false, [md('p', 'basics.s3.body'), ionicSvg()]));
    root.appendChild(card('basics.s4.title', false, [md('p', 'basics.s4.body'),
      h('div', { class: 'basics-row' }, fig(gen('ethane')), fig(gen('ethene')), fig(gen('ethyne')))]));
    root.appendChild(card('basics.s5.title', false, [md('p', 'basics.s5.body'), phStrip(), md('p', 'basics.s5.groups'),
      h('div', { class: 'basics-row' },
        fig(Chem.mol.byId('acetic_acid'), { highlight: 'carboxylic_acid' }),
        fig(Chem.mol.byId('methylamine'), { highlight: 'amine' }))]));
    root.appendChild(card('basics.s6.title', false, [md('p', 'basics.s6.body'), sec6()]));
    root.appendChild(card('basics.s7.title', false, [md('p', 'basics.s7.body'),
      pairRow(['ethanol', 'dimethyl_ether']), pairRow(['butane', 'isobutane'])]));
    root.appendChild(card('basics.s8.title', false, [md('p', 'basics.s8.body'), sec8()]));
    root.appendChild(h('p', { class: 'note' }, Chem.t('common.no_3d_note')));
    c.appendChild(root);
  }

  Chem.app.registerTab({ id: 'basics', labelKey: 'tab.basics', render: render });
})();
