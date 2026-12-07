(function () {
  var h = Chem.util.h;
  var CATS = ['basic', 'solvent', 'everyday', 'food', 'medicine', 'controlled'];
  // i18n-keys: mol.cat.basic, mol.cat.solvent, mol.cat.everyday, mol.cat.food, mol.cat.medicine, mol.cat.controlled

  function fold(s) {
    return String(s || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/å/g, 'a');
  }
  function sorted() {
    return Chem.mol.all().slice().sort(function (a, b) {
      return (a.difficulty - b.difficulty) || Chem.pick(a.name).localeCompare(Chem.pick(b.name), Chem.i18n.lang());
    });
  }
  function matches(m, q) {
    if (!q) return true;
    return [m.name.en, m.name.fi, m.formula].some(function (s) { return fold(s).indexOf(q) >= 0; });
  }
  function wikiUrl(m) {
    var lang = Chem.i18n.lang();
    var w = m.wiki && (m.wiki[lang] || m.wiki.en);
    if (typeof m.wiki === 'string') w = m.wiki;
    if (w) return 'https://' + lang + '.wikipedia.org/wiki/' + encodeURIComponent(String(w).replace(/ /g, '_'));
    return 'https://' + lang + '.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(Chem.pick(m.name)) + '&go=Go';
  }

  function deckMatches(d, q) {
    if (!q) return true;
    return [d.name.en, d.name.fi, d.chem.en, d.chem.fi, d.formula].some(function (s) { return fold(s).indexOf(q) >= 0; });
  }
  function deckRow(d) {
    var ions = d.network ? Chem.t('deck.network') : Chem.mol.ionsText(d);
    var f = h('span', { class: 'deck-formula' });
    f.innerHTML = Chem.mol.formulaHtml(d.formulaDisplay || d.formula);
    var wiki = 'https://' + Chem.i18n.lang() + '.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(Chem.pick(d.chem)) + '&go=Go';
    return h('li', { class: 'deck-item', dataset: { deck: d.id } },
      h('strong', { class: 'deck-name' }, Chem.pick(d.name)), ' ', f,
      h('div', { class: 'deck-ions' }, ions),
      h('div', { class: 'deck-clue' }, Chem.pick(d.clue)),
      h('a', { class: 'deck-wiki', href: wiki, target: '_blank', rel: 'noopener' }, Chem.pick(d.chem)));
  }

  function render(c, params) {
    var root = h('div', { class: 'mols' });
    var all = sorted();
    var st = { q: '', cat: null, id: null, atoms: false, hl: null, practice: false, revealed: false };
    if (params && params.mol && Chem.mol.byId(params.mol)) st.id = params.mol;

    var search = h('input', { type: 'search', class: 'mols-search', 'aria-label': Chem.t('mol.search'), placeholder: Chem.t('mol.search_ph') });
    var cats = h('div', { class: 'mols-cats', role: 'group' });
    var list = h('div', { class: 'mols-list' });
    var detail = h('div', { class: 'mol-detail' });
    var deckList = h('ul', { class: 'deck-list' });
    var deckBox = h('details', { class: 'deck' }, h('summary', null, Chem.t('deck.title')),
      h('p', { class: 'deck-intro' }, Chem.t('deck.intro')), deckList);

    CATS.forEach(function (k) {
      cats.appendChild(h('button', { type: 'button', dataset: { cat: k }, 'aria-pressed': 'false',
        onclick: function () { st.cat = st.cat === k ? null : k; renderList(); } }, Chem.t('mol.cat.' + k)));
    });

    function renderList() {
      Array.prototype.forEach.call(cats.children, function (b) {
        b.setAttribute('aria-pressed', b.dataset.cat === st.cat ? 'true' : 'false');
      });
      list.textContent = '';
      var q = fold(st.q.trim()), n = 0;
      all.forEach(function (m) {
        if (st.cat && (m.category || []).indexOf(st.cat) < 0) return;
        if (!matches(m, q)) return;
        n++;
        list.appendChild(h('button', { type: 'button', class: 'mol-item', dataset: { mol: m.id },
          'aria-current': st.id === m.id ? 'true' : 'false',
          onclick: function () { select(m.id); } }, Chem.pick(m.name)));
      });
      deckList.textContent = '';
      var dn = 0;
      (Chem.data.saltDeck || []).forEach(function (d) {
        if (!deckMatches(d, q)) return;
        dn++;
        deckList.appendChild(deckRow(d));
      });
      deckBox.hidden = !dn;
      if (q && dn) deckBox.open = true;
      if (!n && !dn) list.appendChild(h('p', null, Chem.t('mol.empty')));
    }

    function select(id) {
      st.id = id; st.hl = null; st.revealed = false;
      renderList();
      renderDetail();
    }

    function renderDetail() {
      detail.textContent = '';
      var m = st.id && Chem.mol.byId(st.id);
      if (!m) { detail.appendChild(h('p', null, Chem.t('mol.select'))); return; }
      var hidden = st.practice && !st.revealed;
      var groups = (m.groups || []).map(function (g) { return g.id; })
        .filter(function (id, i, a) { return a.indexOf(id) === i; });

      var svg = h('div', { class: 'mol-svg' });
      function draw() {
        var hl = st.hl === '*' ? groups : st.hl;
        svg.innerHTML = Chem.draw.svg(m, { explicit: st.atoms, highlight: hl, dim: !!hl, scale: 56 });
      }
      draw();

      var tools = h('div', { class: 'mol-tools' });
      tools.appendChild(h('button', { type: 'button', class: 'mol-atoms', 'aria-pressed': st.atoms ? 'true' : 'false',
        onclick: function () { st.atoms = !st.atoms; renderDetail(); } }, Chem.t('mol.atoms')));
      tools.appendChild(h('button', { type: 'button', class: 'mol-practice', 'aria-pressed': st.practice ? 'true' : 'false',
        onclick: function () { st.practice = !st.practice; st.revealed = false; renderDetail(); } }, Chem.t('mol.practice')));
      if (hidden) {
        tools.appendChild(h('button', { type: 'button', class: 'mol-reveal',
          onclick: function () { st.revealed = true; renderDetail(); } }, Chem.t('mol.reveal')));
      }

      var gchips = h('div', { class: 'mol-gchips', role: 'group', 'aria-label': Chem.t('mol.groups') });
      function chip(key, html) {
        var b = h('button', { type: 'button', dataset: { group: key }, 'aria-pressed': st.hl === key ? 'true' : 'false',
          onclick: function () { st.hl = st.hl === key ? null : key; renderDetail(); } });
        b.innerHTML = html;
        gchips.appendChild(b);
      }
      groups.forEach(function (id) { chip(id, Chem.markup('{{t:' + id + '|plain}}')); });
      if (groups.length > 1) chip('*', Chem.util.esc(Chem.t('mol.groups_all')));

      detail.appendChild(svg);
      detail.appendChild(tools);
      if (groups.length) detail.appendChild(gchips);

      if (hidden) {
        detail.appendChild(h('p', { class: 'mol-hidden' }, Chem.t('mol.hidden')));
      } else {
        detail.appendChild(h('h3', { class: 'mol-name' }, Chem.pick(m.name)));
        if (m.iupac) detail.appendChild(h('p', { class: 'mol-iupac' }, Chem.t('mol.iupac') + ': ' + Chem.pick(m.iupac)));
        detail.appendChild(h('p', { class: 'mol-clue' }, h('strong', null, Chem.t('mol.clue') + ': '), Chem.pick(m.clue)));
      }
      var f = h('p', null, Chem.t('mol.formula') + ': ');
      f.appendChild(h('span', { class: 'mol-formula', html: null }));
      f.lastChild.innerHTML = Chem.mol.formulaHtml(Chem.mol.formulaDisplay(m));
      detail.appendChild(f);
      detail.appendChild(h('p', null, h('a', { href: wikiUrl(m), target: '_blank', rel: 'noopener' }, Chem.t('mol.wiki'))));

      detail.appendChild(h('h4', null, Chem.t('mol.groups')));
      if (groups.length) {
        var ul = h('ul', { class: 'mol-groups' });
        groups.forEach(function (id) {
          var li = h('li');
          li.innerHTML = Chem.markup('{{t:' + id + '}}');
          ul.appendChild(li);
        });
        detail.appendChild(ul);
      } else detail.appendChild(h('p', null, Chem.t('mol.no_groups')));

      if (m.note) detail.appendChild(h('div', { class: 'mol-note', role: 'note' }, Chem.pick(m.note)));
    }

    search.addEventListener('input', function () { st.q = search.value; renderList(); });
    var left = h('div', { class: 'mols-left' }, search, cats, list, deckBox);
    root.appendChild(left);
    root.appendChild(detail);
    c.appendChild(root);
    renderList();
    renderDetail();
  }

  Chem.app.registerTab({ id: 'molecules', labelKey: 'tab.molecules', render: render });
})();
