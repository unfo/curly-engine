(function () {
  var h = Chem.util.h;
  var ORDER = ['alcohol', 'ether', 'aldehyde', 'ketone', 'carboxylic_acid', 'ester', 'amine', 'amide', 'alkene', 'alkyne', 'aromatic', 'phenol'];
  var FILTERS = ['all', 'acidic', 'basic', 'neutral'];
  var ICON = { acidic: '▲', basic: '▼', neutral: '●' };
  var COMPARE = [['ethyl_acetate', 'ester'], ['diethyl_ether', 'ether'], ['acetic_acid', 'carboxylic_acid']];
  // i18n-keys: groups.filter.all, groups.filter.acidic, groups.filter.basic, groups.filter.neutral
  // i18n-keys: groups.ab.acidic, groups.ab.basic, groups.ab.neutral
  // i18n-keys: groups.cmp.ethyl_acetate, groups.cmp.diethyl_ether, groups.cmp.acetic_acid

  function line(g) {
    var s = Chem.pick(g.suffix), p = g.prefix ? Chem.pick(g.prefix) : null;
    var out = Chem.t('groups.suffix') + ' ' + s;
    return p ? out + ' · ' + Chem.t('groups.prefix') + ' ' + p : out;
  }

  function foundIn(id) {
    return Chem.mol.all().filter(function (m) {
      return (m.groups || []).some(function (x) { return x.id === id; });
    });
  }

  function render(c) {
    var root = h('div', { class: 'groups' });
    var filter = 'all', open = null, cards = [];
    var bar = h('div', { class: 'groups-filters', role: 'group' });
    var grid = h('div', { class: 'groups-grid' });

    function applyFilter() {
      cards.forEach(function (k) {
        k.el.hidden = filter !== 'all' && k.g.acidBase !== filter;
      });
      Array.prototype.forEach.call(bar.children, function (b) {
        b.setAttribute('aria-pressed', b.dataset.filter === filter ? 'true' : 'false');
      });
    }
    FILTERS.forEach(function (f) {
      bar.appendChild(h('button', { type: 'button', dataset: { filter: f }, onclick: function () { filter = f; applyFilter(); } },
        Chem.t('groups.filter.' + f)));
    });

    function setOpen(k) {
      open = open === k ? null : k;
      cards.forEach(function (x) {
        var on = x === open;
        x.el.classList.toggle('open', on);
        x.head.setAttribute('aria-expanded', on ? 'true' : 'false');
        x.body.hidden = !on;
        x.svg.innerHTML = Chem.draw.svg(x.mol, { highlight: x.id, scale: on ? 56 : 32 });
      });
    }

    ORDER.forEach(function (id) {
      var g = Chem.data.groups[id], mol = Chem.mol.byId(g.example);
      var el = h('div', { class: 'group-card', dataset: { group: id } });
      var svg = h('div', { class: 'group-svg' });
      var head = h('button', { type: 'button', class: 'group-head', 'aria-expanded': 'false' },
        h('span', { class: 'group-term', html: null }), h('span', { class: 'group-suffix' }, line(g)));
      head.firstChild.innerHTML = Chem.markup('{{t:' + id + '|plain}}');
      head.appendChild(svg);
      var body = h('div', { class: 'group-body' });
      body.hidden = true;
      body.appendChild(h('p', { class: 'group-look' }, Chem.pick(g.look)));
      body.appendChild(h('span', { class: 'group-ab ab-' + g.acidBase }, ICON[g.acidBase] + ' ' + Chem.t('groups.ab.' + g.acidBase)));
      var term = h('p', { class: 'group-wiki' });
      term.innerHTML = Chem.markup('{{t:' + id + '}}');
      body.appendChild(term);
      body.appendChild(h('p', null, Chem.t('groups.found_in')));
      var chips = h('div', { class: 'group-chips' });
      foundIn(id).forEach(function (m) {
        chips.appendChild(h('button', { type: 'button', class: 'found-chip', dataset: { mol: m.id },
          onclick: function () { Chem.app.go('molecules', { mol: m.id }); } }, Chem.pick(m.name)));
      });
      body.appendChild(chips);
      el.appendChild(head);
      el.appendChild(body);
      var k = { id: id, g: g, mol: mol, el: el, head: head, body: body, svg: svg };
      svg.innerHTML = Chem.draw.svg(mol, { highlight: id, scale: 32 });
      head.addEventListener('click', function () { setOpen(k); });
      cards.push(k);
      grid.appendChild(el);
    });

    var cmp = h('details', { class: 'groups-compare' }, h('summary', null, Chem.t('groups.compare.title')));
    cmp.appendChild(h('p', null, Chem.t('groups.compare.intro')));
    var row = h('div', { class: 'groups-compare-row' });
    COMPARE.forEach(function (x) {
      var f = h('figure');
      f.innerHTML = Chem.draw.svg(Chem.mol.byId(x[0]), { highlight: x[1] }) +
        '<figcaption>' + Chem.util.esc(Chem.pick(Chem.mol.byId(x[0]).name)) + '</figcaption>';
      f.appendChild(h('p', null, Chem.t('groups.cmp.' + x[0])));
      row.appendChild(f);
    });
    cmp.appendChild(row);

    root.appendChild(bar);
    root.appendChild(grid);
    root.appendChild(cmp);
    c.appendChild(root);
    applyFilter();
  }

  Chem.app.registerTab({ id: 'groups', labelKey: 'tab.groups', render: render });
})();
