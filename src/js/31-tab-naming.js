(function () {
  var h = Chem.util.h;
  var LEGEND = ['ane', 'ene', 'yne', 'alcohol', 'aldehyde', 'ketone', 'carboxylic_acid', 'ester', 'amine'];
  var SAT = { ane: ['-ane', '-aani'], ene: ['-ene', '-eeni'], yne: ['-yne', '-yyni'] };
  var ROLE_COLOR = { ring: '--accent', stem: '--ink', locant: '--ink-2', alkyl: '--g-ester' };
  // i18n-keys: naming.ex.methane, naming.ex.ethane, naming.ex.propane, naming.ex.hexane, naming.ex.cyclohexane, naming.ex.ethene, naming.ex.but-1-ene, naming.ex.ethyne
  // i18n-keys: naming.ex.ethanol, naming.ex.butan-2-ol, naming.ex.propanone, naming.ex.ethanal, naming.ex.ethanoic-acid, naming.ex.ethyl-ethanoate, naming.ex.cyclohexanol, naming.ex.butan-2-amine
  // i18n-keys: naming.legend.ane, naming.legend.ene, naming.legend.yne

  function md(tag, key, vars) {
    var el = h(tag), s = Chem.t(key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    el.innerHTML = Chem.markup(s);
    return el;
  }

  function stemSection() {
    var sec = h('section', { class: 'naming-section' });
    var view = h('div', { class: 'naming-stem-view' });
    var rows = [];
    function show(n) {
      var b = Chem.gen.build({ family: 'chain', n: n, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1 });
      view.textContent = '';
      view.innerHTML = Chem.draw.svg(b.mol);
      view.appendChild(h('p', { class: 'naming-count' }, Chem.t('naming.stems.count').replace('{n}', n)));
      rows.forEach(function (r, i) { r.className = i + 1 === n ? 'sel' : ''; r.setAttribute('aria-selected', i + 1 === n ? 'true' : 'false'); });
    }
    var tbody = h('tbody');
    Chem.naming.stemTable().forEach(function (s) {
      var tr = h('tr', { tabindex: '0', role: 'button', dataset: { n: String(s.n) } },
        h('td', null, String(s.n)), h('td', null, s.en), h('td', null, s.fi));
      tr.addEventListener('click', function () { show(s.n); });
      tr.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(s.n); }
      });
      rows.push(tr);
      tbody.appendChild(tr);
    });
    sec.appendChild(h('h2', null, Chem.t('naming.stems.title')));
    sec.appendChild(h('p', null, Chem.t('naming.stems.intro')));
    sec.appendChild(h('table', { class: 'naming-table' },
      h('thead', null, h('tr', null, h('th', null, Chem.t('naming.stems.n')), h('th', null, Chem.t('naming.stems.en')), h('th', null, Chem.t('naming.stems.fi')))), tbody));
    sec.appendChild(view);
    show(1);
    return sec;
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

  function dissector(params) {
    var ex = Chem.data.namingExamples, cur = ex[0], active = -1;
    if (params && params.spec) {
      var key = Chem.gen.key(params.spec);
      ex.forEach(function (e) { if (Chem.gen.key(e.spec) === key) cur = e; });
    }
    var sec = h('section', { class: 'naming-section' });
    var chips = h('div', { class: 'naming-chips', role: 'group', 'aria-label': Chem.t('naming.dissect.pick') });
    var out = h('div');
    function paint() {
      var lang = Chem.i18n.lang(), nm = Chem.naming.name(cur.spec), b = Chem.gen.build(cur.spec);
      var parts = nm[lang].parts;
      out.textContent = '';
      var part = active >= 0 ? parts[active] : null;
      var hl = part ? highlightFor(part, b.atomRoles) : null;
      var explain = h('p', { class: 'naming-explain', 'aria-live': 'polite' },
        part ? nm.explain(part)[lang] : Chem.t('naming.dissect.none'));
      var fig = h('div');
      fig.innerHTML = Chem.draw.svg(b.mol, hl ? { highlight: hl } : {});
      out.appendChild(Chem.ui.nameSegments(parts, {
        activeIndex: active,
        onActive: function (i) {
          if (i === active) return;
          active = i;
          // update in place so hover/focus is not lost
          var segs = out.querySelectorAll('.seg');
          Array.prototype.forEach.call(segs, function (s) {
            var on = s.dataset.index === String(i);
            s.classList.toggle('active', on);
            s.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          var p = parts[i], hh = highlightFor(p, b.atomRoles);
          explain.textContent = nm.explain(p)[lang];
          fig.innerHTML = Chem.draw.svg(b.mol, hh ? { highlight: hh } : {});
        }
      }));
      out.appendChild(explain);
      out.appendChild(fig);
      var names = h('p', { class: 'naming-names' });
      names.innerHTML = Chem.util.esc(Chem.t('naming.dissect.names')) + ': ' +
        ['en', 'fi'].map(function (l) {
          return '<span class="' + (l === lang ? 'cur' : '') + '" data-lang="' + l + '">' + l.toUpperCase() + ' ' + Chem.util.esc(nm[l].full) + '</span>';
        }).join(' · ') + ' · ' + Chem.mol.formulaHtml(b.mol.formula);
      out.appendChild(names);
      if (nm.trivial) {
        var tv = nm.trivial[lang] || nm.trivial.en;
        out.appendChild(h('p', { class: 'naming-trivial' }, Chem.t('naming.dissect.trivial') + ': ' + tv));
      }
      out.appendChild(h('button', { type: 'button', class: 'naming-go', onclick: function () { Chem.app.go('sandbox', { spec: cur.spec }); } }, Chem.t('naming.go_sandbox')));
    }
    function chipState() {
      Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', c.dataset.id === cur.id ? 'true' : 'false'); });
    }
    ex.forEach(function (e) {
      chips.appendChild(h('button', {
        type: 'button', dataset: { id: e.id },
        onclick: function () { cur = e; active = -1; chipState(); paint(); }
      }, Chem.t('naming.ex.' + e.id)));
    });
    sec.appendChild(h('h2', null, Chem.t('naming.dissect.title')));
    sec.appendChild(h('p', null, Chem.t('naming.dissect.hint')));
    sec.appendChild(chips);
    sec.appendChild(out);
    chipState();
    paint();
    return sec;
  }

  function legend() {
    var sec = h('section', { class: 'naming-section' });
    var tb = h('tbody');
    LEGEND.forEach(function (id) {
      var tr = h('tr'), meaning = h('td');
      if (SAT[id]) {
        tr.appendChild(h('td', null, SAT[id][0]));
        meaning.innerHTML = Chem.markup(Chem.t('naming.legend.' + id));
        tr.appendChild(meaning);
        tr.appendChild(h('td', null, SAT[id][1]));
      } else {
        var sf = Chem.naming.suffixFor(id);
        tr.appendChild(h('td', null, sf.en));
        meaning.innerHTML = Chem.markup('{{t:' + Chem.data.groups[id].term + '}}');
        tr.appendChild(meaning);
        tr.appendChild(h('td', null, sf.fi));
      }
      tb.appendChild(tr);
    });
    sec.appendChild(h('h2', null, Chem.t('naming.legend.title')));
    sec.appendChild(h('table', { class: 'naming-table' },
      h('thead', null, h('tr', null, h('th', null, Chem.t('naming.legend.suffix')), h('th', null, Chem.t('naming.legend.meaning')), h('th', null, Chem.t('naming.legend.fi')))), tb));
    return sec;
  }

  function render(c, params) {
    var root = h('div', { class: 'naming' });
    root.appendChild(stemSection());
    root.appendChild(dissector(params));
    root.appendChild(legend());
    var d = h('details', { class: 'naming-section' }, h('summary', null, Chem.t('naming.number.title')),
      h('p', null, Chem.t('naming.number.l1')), h('p', null, Chem.t('naming.number.l2')), h('p', null, Chem.t('naming.number.l3')));
    root.appendChild(d);
    c.appendChild(root);
  }

  Chem.app.registerTab({ id: 'naming', labelKey: 'tab.naming', render: render });
})();
