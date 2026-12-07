(function () {
  var h = Chem.util.h;
  var tabs = [];
  var state = { active: null, dirty: {}, params: {}, root: null, panel: null, bar: null, langBox: null, title: null };
  var IDS = ['basics', 'naming', 'groups', 'molecules', 'quiz', 'sandbox'];

  function tr(key) {
    if (Chem.t) return Chem.t(key);
    return key === 'app.title' ? 'Chem Tutor' : key.replace(/^tab\./, '');
  }
  function find(id) { return tabs.filter(function (t) { return t.id === id; })[0]; }

  function renderActive() {
    var t = find(state.active);
    if (!t) return;
    state.panel.textContent = '';
    state.panel.setAttribute('aria-labelledby', 'tab-' + t.id);
    state.panel.id = 'panel-' + t.id;
    t.render(state.panel, state.params);
    state.dirty[t.id] = false;
  }

  function renderChrome() {
    state.title.textContent = tr('app.title');
    state.langBox.textContent = '';
    if (Chem.i18n && Chem.i18n.lang) {
      ['en', 'fi'].forEach(function (l) {
        state.langBox.appendChild(h('button', {
          type: 'button', 'aria-pressed': Chem.i18n.lang() === l ? 'true' : 'false',
          onclick: function () { Chem.i18n.setLang(l); }
        }, l.toUpperCase()));
      });
    }
    state.bar.textContent = '';
    tabs.forEach(function (t) {
      var sel = t.id === state.active;
      state.bar.appendChild(h('button', {
        type: 'button', role: 'tab', id: 'tab-' + t.id, 'aria-selected': sel ? 'true' : 'false',
        'aria-controls': 'panel-' + t.id, tabindex: sel ? '0' : '-1',
        dataset: { tab: t.id },
        onclick: function () { go(t.id); },
        onkeydown: function (e) { onKey(e, t.id); }
      }, tr(t.labelKey)));
    });
  }

  function onKey(e, id) {
    var i = tabs.map(function (t) { return t.id; }).indexOf(id);
    var n = tabs.length, j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % n;
    else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = n - 1;
    if (j < 0) return;
    e.preventDefault();
    go(tabs[j].id);
    var b = state.bar.querySelector('#tab-' + tabs[j].id);
    if (b) b.focus();
  }

  function go(id, params) {
    if (!find(id)) return;
    state.params = params || {};
    state.active = id;
    if (typeof location !== 'undefined' && location.hash !== '#' + id) location.hash = id;
    renderChrome();
    renderActive();
  }

  function onLang() {
    Object.keys(state.dirty).forEach(function (k) { state.dirty[k] = true; });
    document.documentElement.lang = Chem.i18n.lang();
    renderChrome();
    renderActive();
  }

  function hashId() {
    var id = (location.hash || '').replace(/^#/, '');
    return IDS.indexOf(id) >= 0 && find(id) ? id : null;
  }

  Chem.app.registerTab = function (def) {
    if (find(def.id)) return;
    tabs.push(def);
    tabs.sort(function (a, b) { return IDS.indexOf(a.id) - IDS.indexOf(b.id); });
  };
  Chem.app.hasTab = function (id) { return !!find(id); };
  Chem.app.go = go;

  Chem.app.start = function () {
    var root = document.getElementById('app');
    state.title = h('h1');
    state.langBox = h('div', { class: 'lang-toggle', role: 'group', 'aria-label': 'Language' });
    state.bar = h('div', { class: 'tabbar', role: 'tablist' });
    state.panel = h('div', { role: 'tabpanel', tabindex: '0' });
    root.textContent = '';
    root.appendChild(h('header', { class: 'app-header' }, state.title, state.langBox));
    root.appendChild(state.bar);
    root.appendChild(state.panel);
    state.root = root;
    if (Chem.i18n && Chem.i18n.onChange) Chem.i18n.onChange(onLang);
    window.addEventListener('hashchange', function () {
      var id = hashId();
      if (id && id !== state.active) go(id);
    });
    var first = hashId() || (tabs[0] && tabs[0].id);
    if (first) {
      state.active = first;
      renderChrome();
      renderActive();
    }
  };
})();
