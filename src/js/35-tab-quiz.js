(function () {
  var h = Chem.util.h, Q = Chem.quiz;
  // i18n-keys: quiz.prompt.name_to_structure, quiz.prompt.structure_to_name, quiz.prompt.spot_group, quiz.prompt.spot_group_multi
  // i18n-keys: quiz.prompt.match_name, quiz.prompt.match_struct
  // i18n-keys: quiz.explain.name, quiz.explain.group, quiz.explain.groups, quiz.explain.product
  // i18n-keys: quiz.hint.suffix, quiz.hint.group, quiz.hint.look
  // i18n-keys: quiz.topic.name_to_structure, quiz.topic.structure_to_name, quiz.topic.spot_group, quiz.topic.match_product
  // i18n-keys: quiz.topic.structure_to_formula, quiz.topic.name_formula_pair, quiz.topic.name_to_formula
  // i18n-keys: quiz.prompt.structure_to_formula, quiz.prompt.name_formula_pair, quiz.explain.counts, quiz.explain.pair
  // i18n-keys: quiz.hint.carbons, quiz.view, quiz.view.ball, quiz.view.skeletal, quiz.legend
  // i18n-keys: quiz.prompt.name_to_formula, quiz.prompt.formula_to_name, quiz.explain.ions, quiz.explain.network
  var COUNT = 10;
  var FTYPES = ['structure_to_formula', 'name_formula_pair'];
  // State lives here (not in render) so a language switch or tab revisit re-renders in place.
  var S = { screen: 'start', level: 1, topics: null, round: [], idx: 0, sel: [], done: false, hint: false,
    streak: 0, results: [], resetArm: false, root: null, view: null };
  function curView() { if (!S.view) { try { S.view = Chem.storage.get().view; } catch (e) { /* default */ } if (S.view !== 'skeletal') S.view = 'ball'; } return S.view; }

  function has(key) { return !!Chem.data.ui[key]; }
  function label(o) { return Chem.pick({ en: o.labelEn, fi: o.labelFi }); }
  function termName(id) { return id && Chem.data.terms[id] ? Chem.pick(Chem.data.terms[id]) : ''; }
  function molOf(x) {
    if (!x) return null;
    if (x.molId) return Chem.mol.byId(x.molId);
    if (x.spec) return Chem.gen.build(x.spec).mol;
    return null;
  }
  function svgOf(mol, extra) {
    var o = { title: '', scale: 30 };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return Chem.draw.svg(mol, o);
  }
  function types() { return Q.types(); }
  function topicOn(t) { return !S.topics || S.topics[t] !== false; }
  function cur() { return S.round[S.idx]; }
  function pct(s) { return s && s.seen ? Math.round(100 * s.correct / s.seen) + '%' : Chem.t('quiz.none'); }

  // ---- text resolution -------------------------------------------------------
  function resolve(q, spec) {
    if (!spec) return '';
    var v = spec.vars || {}, mol = molOf({ molId: v.molId });
    var vars = {};
    var name = v.nameEn ? Chem.pick({ en: v.nameEn, fi: v.nameFi }) : (mol ? Chem.pick(mol.name) : label(q.prompt));
    vars.name = name;
    var gid = Array.isArray(v.group) ? v.group[0] : v.group;
    vars.group = termName(gid);
    vars.look = gid && Chem.data.groups[gid] ? Chem.pick(Chem.data.groups[gid].look) : '';
    vars.clue = mol && mol.clue ? Chem.pick(mol.clue) : '';
    vars.suffix = v.suffix ? Chem.pick(v.suffix) : '';
    vars.ions = v.ions || '';
    vars.counts = v.counts ? Q.countsText(v.counts) : '';
    vars.formula = v.formulaDisplay || v.formula || '';
    vars.carbons = v.carbons != null ? v.carbons : '';
    vars.groups = (v.groups || []).map(termName).join(', ');
    return Chem.t(spec.key, vars);
  }
  function promptText(q) {
    var p = q.prompt, key = 'quiz.prompt.' + q.type;
    if (q.type === 'name_to_formula' && p.kind === 'formula') key = 'quiz.prompt.formula_to_name';
    else if (q.type === 'spot_group' && p.multi) key += '_multi';
    else if (q.type === 'match_product') key = p.kind === 'mol' ? 'quiz.prompt.match_struct' : 'quiz.prompt.match_name';
    if (!has(key)) return '';
    return Chem.t(key, { name: p.labelEn ? label(p) : '' });
  }

  // ---- pieces ----------------------------------------------------------------
  function promptEl(q) {
    var p = q.prompt, el = h('div', { class: 'quiz-prompt' }), t = promptText(q);
    if (t) el.appendChild(h('p', { class: 'quiz-q' }, t));
    var mol = molOf(p);
    if (mol) {
      var hl = null;
      if (p.kind === 'group' && p.atoms) hl = { atoms: p.atoms };
      else if (S.done && p.multi) hl = Chem.mol.groupsOf(mol);
      var d = h('div', { class: 'quiz-svg' });
      d.innerHTML = svgOf(mol, { scale: 40, highlight: hl, style: q.view });
      el.appendChild(d);
      if (q.view === 'ball') el.appendChild(h('div', { class: 'quiz-legend', 'aria-label': Chem.t('quiz.legend') })).innerHTML = Chem.draw.legend(mol);
    } else if (p.kind === 'formula') {
      el.appendChild(h('p', { class: 'quiz-name quiz-formula' })).innerHTML = '<strong>' + Chem.mol.formulaHtml(p.formula) + '</strong>';
    } else if (p.labelEn && !t) el.appendChild(h('p', { class: 'quiz-name' }, label(p)));
    else if (p.labelEn) el.appendChild(h('p', { class: 'quiz-name' }, h('strong', null, label(p))));
    return el;
  }

  function optionEl(q, o, i) {
    var picked = S.sel.indexOf(i) >= 0, isAns = q.answer.indexOf(i) >= 0, cls = 'quiz-opt';
    var b = h('button', { type: 'button', class: cls, dataset: { idx: i, kind: o.kind },
      'aria-pressed': picked ? 'true' : 'false', onclick: function () { choose(i); } });
    var mol = molOf(o);
    if (mol) {
      var d = h('span', { class: 'quiz-svg' });
      d.innerHTML = svgOf(mol, { style: q.view });
      b.appendChild(d);
      b.setAttribute('aria-label', String(i + 1));
    } else if (o.formula) {
      var tx = h('span', { class: 'quiz-text' });
      tx.innerHTML = (o.nameEn ? Chem.util.esc(Chem.pick({ en: o.nameEn, fi: o.nameFi })) + ' — ' : '') + Chem.mol.formulaHtml(o.formula);
      b.appendChild(tx);
    } else b.appendChild(h('span', { class: 'quiz-text' }, label(o)));
    b.appendChild(h('span', { class: 'quiz-key', 'aria-hidden': 'true' }, String(i + 1)));
    if (S.done) {
      b.disabled = true;
      var icon = '';
      if (isAns && picked) { b.classList.add('correct'); icon = '✓'; }
      else if (picked) { b.classList.add('wrong'); icon = '✗'; }
      else if (isAns) { b.classList.add('missed'); icon = '✓'; }
      if (icon) b.appendChild(h('span', { class: 'quiz-icon', 'aria-hidden': 'true' }, icon));
      if (mol) b.appendChild(h('span', { class: 'quiz-cap' }, label(o)));
    }
    return b;
  }

  function feedbackEl(q) {
    var r = S.results[S.results.length - 1], ok = r.correct;
    var el = h('div', { class: 'quiz-feedback ' + (ok ? 'ok' : 'bad'), role: 'status' });
    el.appendChild(h('p', null, h('strong', null, (ok ? '✓ ' + Chem.t('quiz.correct') : '✗ ' + Chem.t('quiz.wrong')))));
    if (!ok) {
      var names = q.answer.map(function (i) { return label(q.options[i]); }).join(', ');
      el.appendChild(h('p', null, Chem.t('quiz.correct_answer') + ': ' + names));
    }
    el.appendChild(h('p', null, resolve(q, q.explain)));
    var mol = q.explain && q.explain.vars && q.explain.vars.molId ? Chem.mol.byId(q.explain.vars.molId) : null;
    if (mol) {
      var d = h('div', { class: 'quiz-svg' });
      d.innerHTML = svgOf(mol, { scale: 36, highlight: Chem.mol.groupsOf(mol) });
      el.appendChild(d);
    }
    return el;
  }

  // ---- actions ---------------------------------------------------------------
  function redraw() { if (S.root) draw(S.root); }

  function choose(i) {
    var q = cur();
    if (S.screen !== 'q' || S.done || !q || i < 0 || i >= q.options.length) return;
    if (q.multi) {
      var k = S.sel.indexOf(i);
      if (k >= 0) S.sel.splice(k, 1); else S.sel.push(i);
      redraw();
      var btn = S.root && S.root.querySelector('[data-idx="' + i + '"]');
      if (btn) btn.focus();
    } else { S.sel = [i]; submit(); }
  }

  function submit() {
    var q = cur();
    if (!q || S.done || !S.sel.length) return;
    var res = Q.check(q, S.sel);
    S.done = true;
    S.streak = res.correct ? S.streak + 1 : 0;
    S.results.push({ q: q, sel: S.sel.slice(), correct: res.correct });
    Q.record(q.topic, res.correct);
    try {
      if (S.streak > (Chem.storage.get().bestStreak || 0)) Chem.storage.patch({ bestStreak: S.streak });
    } catch (e) { /* best effort */ }
    redraw();
    var nx = S.root && S.root.querySelector('.quiz-next');
    if (nx) nx.focus();
  }

  function next() {
    if (!S.done) return;
    if (S.idx + 1 >= S.round.length) {
      S.screen = 'end';
      try { Chem.storage.patch({ rounds: (Chem.storage.get().rounds || 0) + 1 }); } catch (e) { /* best effort */ }
    } else { S.idx++; S.sel = []; S.done = false; S.hint = false; }
    redraw();
  }

  function start() {
    var on = types().filter(topicOn);
    if (!on.length) return;
    S.round = Q.round(Q.rng, { level: S.level, topics: on, count: COUNT, view: curView() });
    S.idx = 0; S.sel = []; S.done = false; S.hint = false; S.streak = 0; S.results = []; S.screen = 'q';
    redraw();
  }

  function onKey(e) {
    if (!S.root || !S.root.isConnected || S.screen !== 'q') return;
    if (!S.root.contains(e.target) && e.target !== document.body && e.target !== document) return;
    var q = cur();
    if (S.screen === 'q' && q && /^[1-9]$/.test(e.key)) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var i = Number(e.key) - 1;
      if (i < q.options.length) { e.preventDefault(); choose(i); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (e.target && e.target.classList && e.target.classList.contains('quiz-next')) return;
      if (e.target && e.target.classList && (e.target.classList.contains('quiz-hintbtn') || e.target.classList.contains('quiz-checkbtn'))) return;
      if (S.done) { e.preventDefault(); next(); }
      else if (q && q.multi && S.sel.length) { e.preventDefault(); submit(); }
    }
  }
  var keyBound = false;

  // ---- screens ---------------------------------------------------------------
  function setView(v) {
    S.view = v;
    try { Chem.storage.patch({ view: v }); } catch (e) { /* best effort */ }
    S.round.forEach(function (q) { if (FTYPES.indexOf(q.type) >= 0) q.view = v; });
    redraw();
  }
  function viewPicker(where) {
    var box = h('div', { class: 'quiz-opts quiz-view', role: 'group', 'aria-label': Chem.t('quiz.view'), dataset: { where: where } });
    ['ball', 'skeletal'].forEach(function (v) {
      box.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-viewbtn', dataset: { view: v },
        'aria-pressed': curView() === v ? 'true' : 'false', onclick: function () { setView(v); } }, Chem.t('quiz.view.' + v)));
    });
    return box;
  }

  function startScreen(root) {
    var st = Chem.storage.get();
    root.appendChild(h('h2', null, Chem.t('quiz.title')));
    var lv = h('div', { class: 'quiz-opts', role: 'radiogroup', 'aria-label': Chem.t('quiz.level') });
    [1, 2, 3].forEach(function (n) {
      lv.appendChild(h('label', null,
        h('input', { type: 'radio', name: 'quiz-level', value: n, checked: S.level === n, dataset: { level: n },
          onchange: function () { S.level = n; } }), Chem.t('quiz.level_n', { n: n })));
    });
    root.appendChild(lv);
    var tp = h('div', { class: 'quiz-opts', role: 'group', 'aria-label': Chem.t('quiz.topics') });
    types().forEach(function (t) {
      tp.appendChild(h('label', null,
        h('input', { type: 'checkbox', value: t, checked: topicOn(t), dataset: { topic: t },
          onchange: function (e) {
            S.topics = S.topics || {};
            S.topics[t] = e.target.checked;
            var go = root.querySelector('.quiz-startbtn');
            if (go) go.disabled = !types().some(topicOn);
          } }), Chem.t('quiz.topic.' + t)));
    });
    root.appendChild(tp);
    root.appendChild(viewPicker('start'));
    root.appendChild(h('div', { class: 'quiz-start' },
      h('button', { type: 'button', class: 'quiz-btn quiz-primary quiz-startbtn', disabled: !types().some(topicOn), onclick: start },
        Chem.t('quiz.start'))));
    root.appendChild(h('h3', null, Chem.t('quiz.stats')));
    var tb = h('table', { class: 'quiz-table' },
      h('tr', null, h('th', null, Chem.t('quiz.topic')), h('th', null, Chem.t('quiz.accuracy')), h('th', null, Chem.t('quiz.seen'))));
    types().forEach(function (t) {
      var s = (st.stats || {})[t];
      tb.appendChild(h('tr', { dataset: { topic: t } }, h('td', null, Chem.t('quiz.topic.' + t)),
        h('td', null, pct(s)), h('td', null, String(s ? s.seen : 0))));
    });
    root.appendChild(tb);
    root.appendChild(h('p', { class: 'quiz-best' }, Chem.t('quiz.best_streak') + ': ' + (st.bestStreak || 0) + ' · ' +
      Chem.t('quiz.rounds') + ': ' + (st.rounds || 0)));
    root.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-reset', onclick: function () {
      if (!S.resetArm) { S.resetArm = true; redraw(); return; }
      S.resetArm = false;
      Chem.storage.reset();
      redraw();
    } }, S.resetArm ? Chem.t('quiz.reset_confirm') : Chem.t('quiz.reset')));
  }

  function questionScreen(root) {
    var q = cur();
    root.appendChild(h('div', { class: 'quiz-bar' },
      h('span', { class: 'quiz-progress' }, Chem.t('quiz.progress', { n: S.idx + 1, total: S.round.length })),
      h('span', { class: 'quiz-streak' }, Chem.t('quiz.streak', { n: S.streak }))));
    root.appendChild(promptEl(q));
    if (FTYPES.indexOf(q.type) >= 0 && !S.done) root.appendChild(viewPicker('question'));
    if (q.multi && !S.done) root.appendChild(h('p', { class: 'quiz-hint' }, Chem.t('quiz.multi_hint')));
    var grid = h('div', { class: 'quiz-grid', role: 'group' });
    q.options.forEach(function (o, i) { grid.appendChild(optionEl(q, o, i)); });
    root.appendChild(grid);
    if (!S.done) {
      if (q.hint && q.hint.vars && (q.hint.vars.group || q.hint.key === 'quiz.hint.look' || q.hint.key === 'quiz.hint.carbons')) {
        if (S.hint) root.appendChild(h('p', { class: 'quiz-hint' }, resolve(q, q.hint)));
        else root.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-hintbtn', onclick: function () { S.hint = true; redraw(); } },
          Chem.t('quiz.hint_btn')));
      }
      if (q.multi) root.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-primary quiz-checkbtn', disabled: !S.sel.length, onclick: submit },
        Chem.t('quiz.check')));
      root.appendChild(h('p', { class: 'quiz-hint' }, Chem.t('quiz.keys_hint')));
    } else {
      root.appendChild(feedbackEl(q));
      root.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-primary quiz-next', onclick: next },
        S.idx + 1 >= S.round.length ? Chem.t('quiz.finish') : Chem.t('quiz.next')));
    }
  }

  function endScreen(root) {
    var score = S.results.filter(function (r) { return r.correct; }).length;
    root.appendChild(h('h2', null, Chem.t('quiz.round_over')));
    root.appendChild(h('p', { class: 'quiz-score' }, h('strong', null, Chem.t('quiz.score', { n: score, total: S.results.length }))));
    var per = {}, order = [];
    S.results.forEach(function (r) {
      if (!per[r.q.topic]) { per[r.q.topic] = { seen: 0, correct: 0 }; order.push(r.q.topic); }
      per[r.q.topic].seen++;
      if (r.correct) per[r.q.topic].correct++;
    });
    root.appendChild(h('h3', null, Chem.t('quiz.per_topic')));
    var tb = h('table', { class: 'quiz-table' });
    order.forEach(function (t) {
      tb.appendChild(h('tr', { dataset: { topic: t } }, h('td', null, Chem.t('quiz.topic.' + t)),
        h('td', null, per[t].correct + '/' + per[t].seen)));
    });
    root.appendChild(tb);
    var bad = S.results.filter(function (r) { return !r.correct; });
    root.appendChild(h('h3', null, Chem.t('quiz.review')));
    if (!bad.length) root.appendChild(h('p', null, Chem.t('quiz.no_mistakes')));
    else {
      var ul = h('ul', { class: 'quiz-review' });
      bad.forEach(function (r) {
        var q = r.q, li = h('li', null, h('p', null, promptText(q)));
        var m = molOf(q.prompt), d;
        if (q.prompt.kind === 'formula') li.appendChild(h('p', null, q.prompt.formula));
        if (q.prompt.labelEn) li.appendChild(h('p', null, h('strong', null, label(q.prompt))));
        if (m) { d = h('div', { class: 'quiz-svg' }); d.innerHTML = svgOf(m, { scale: 30 }); li.appendChild(d); }
        li.appendChild(h('p', null, '✓ ' + Chem.t('quiz.correct_answer') + ': ' + q.answer.map(function (i) { return label(q.options[i]); }).join(', ')));
        li.appendChild(h('p', null, '✗ ' + Chem.t('quiz.your_answer') + ': ' + r.sel.map(function (i) { return label(q.options[i]); }).join(', ')));
        ul.appendChild(li);
      });
      root.appendChild(ul);
    }
    root.appendChild(h('button', { type: 'button', class: 'quiz-btn quiz-primary quiz-newround', onclick: function () {
      S.screen = 'start'; redraw();
    } }, Chem.t('quiz.new_round')));
  }

  function draw(c) {
    c.textContent = '';
    var root = h('div', { class: 'quiz' });
    if (S.screen === 'q' && cur()) questionScreen(root);
    else if (S.screen === 'end') endScreen(root);
    else { S.screen = 'start'; startScreen(root); }
    c.appendChild(root);
  }

  Chem.app.registerTab({
    id: 'quiz',
    labelKey: 'tab.quiz',
    render: function (c) {
      S.root = c;
      S.resetArm = false;
      if (!keyBound) { keyBound = true; document.addEventListener('keydown', onKey); }
      draw(c);
    }
  });
})();
